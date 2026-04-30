# Security Specification for BD TopUp 24

## Data Invariants
1. A user can only access their own profile and orders.
2. Orders belong to a user and once created, the `userId` and `amount` should be immutable for the user.
3. Wallet balance can only be updated by the user during a valid checkout or by the system. (In this demo, we trust the client for wallet deductions during checkout).
4. Deposits are created as 'pending' and only admins can approve them.
5. All IDs must follow strict format.

## Dirty Dozen Payloads (Rejection Targets)
1. Creating an order for another user.
2. Updating an order status to 'completed' as a normal user.
3. Updating another user's wallet balance.
4. Setting a user's role to 'admin' during creation (unless dev).
5. Injecting a massive string into a document ID.
6. Deleting an order as a user.
7. Reading all orders in the system.
8. Modifying `createdAt` field on an existing order.
9. Creating a deposit for another user.
10. Approving a deposit as a non-admin.
11. Reading another user's private profile data.
12. Creating a user profile with an ID different from the auth UID.
