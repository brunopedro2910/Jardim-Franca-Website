# Backend Setup

The complete setup instructions are maintained in [README.md](README.md).

In summary:

1. Run `backend/schema.sql` in MySQL Workbench.
2. Create the local `jardim_user` account and grant access to `jardim_franca.*`.
3. Copy `.env.example` to `.env` and enter the local database credentials.
4. Run `npm.cmd install`.
5. Run `npm.cmd start`.
6. Open `http://localhost:3000`.

Local passwords and machine-specific paths must not be added to this file or committed to Git.
