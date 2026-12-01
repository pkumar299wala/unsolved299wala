# Security Specification — Unsolved.299wala.com

## 1. Data Invariants
1. **Admin Authority**: Only verified admins (`galaxyscienceacademy@gmail.com` or UIDs in `/admins/{uid}`) can create, update, soft-delete, or restore exam papers (`/papers/{paperId}`), paper image assets (`/paper_assets/{assetId}`), or exam negative marking configs (`/exam_configs/{examId}`).
2. **PII Isolation**: User profiles (`/users/{userId}`), teacher profiles (`/teachers/{teacherId}`), answer sheet submissions (`/submissions/{submissionId}` containing 10-digit mobile numbers), and doubts (`/doubts/{doubtId}` containing student mobile numbers) are strictly readable only by the resource owner, authorized teachers (for submissions/doubts), and admins.
3. **No Self-Assigned Admin Role**: Users creating `/users/{userId}` can only assign `role` as `'student'` or `'teacher'`, never `'admin'`. Users cannot update their own `role` to `'admin'`.
4. **Public Leaderboard Without PII**: Completed exam attempts (`/attempts/{attemptId}`) store only `displayName` (no phone numbers, no email addresses) so Top-10 set leaderboards never leak student PII.
5. **Immutable Ownership & Timestamps**: `userId`, `createdBy`, and `createdAt` cannot be modified after creation (`incoming().createdAt == existing().createdAt`). All `createdAt` / `updatedAt` timestamps must match `request.time`.
6. **Master Gate on Subcollections**: `/teachers/{teacherId}/students/{studentId}` verifies parent `/teachers/{teacherId}` exists and belongs to `request.auth.uid`.

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated Paper Write**: Anonymous request attempting `create` on `/papers/test-paper`.
2. **Student Privilege Escalation**: Signed-in student attempting `create` on `/users/{uid}` with `role: "admin"`.
3. **Cross-User Profile Read (PII Leak)**: Signed-in student A attempting `get` on `/users/{studentB_uid}`.
4. **Shadow Field Injection on Progress**: Signed-in student sending `{ ...validProgress, isAdmin: true }` to `/progress/{id}`.
5. **ID Poisoning (1.5KB ID)**: Request attempting `create` on `/progress/` with a 1500-character document ID.
6. **Blanket List Scraping on Submissions**: Student attempting `list` on `/submissions` without `userId == request.auth.uid`.
7. **Email Spoofing**: Request with `email: "galaxyscienceacademy@gmail.com"` and `email_verified: false` attempting admin write on `/papers/p1`.
8. **Teacher Impersonation**: Teacher A attempting to create/read a student in `/teachers/{teacherB}/students/s1`.
9. **Attempt Ownership Spoofing**: Student A attempting to create `/attempts/a1` with `userId: "studentB"`.
10. **Terminal Status Bypass on Submission**: Student attempting to update a `"checked"` submission back to `"pending"` or inject `marksAwarded: 100`.
11. **Timestamp Forgery**: Student creating `/progress/p1` with a backdated `updatedAt` instead of `request.time`.
12. **Unbounded Array Resource Exhaustion**: Client attempting to write 500 items into `markedForReview` array on `/progress/p1`.
