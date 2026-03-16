Atlas import files for this project

Collections to import

1. `companies`
2. `employees`
3. `bankdetails`

Important notes

- Import `companies` first.
- Import `employees` second.
- Import `bankdetails` last.
- In the employee model, the company field is spelled `compnayId` in code. Use that exact field name in Atlas import files.
- If you import employees directly into Atlas, `password` will not be hashed by Mongoose hooks. That means login can fail unless you either:
  - leave `password` empty and activate the account from the app, or
  - import already-hashed passwords.
- If you import bank details directly into Atlas, `accountNumber`, `ifscCode`, and `upiId` will not be encrypted by Mongoose hooks.

Recommended Atlas import flow

1. In Atlas, open your cluster.
2. Open the database used by `MONGO_URI`.
3. Create/import collection `companies` from `companies.sample.json`.
4. Create/import collection `employees` from `employees.sample.json`.
5. Only if needed, create/import collection `bankdetails` from `bankdetails.sample.json`.

Safer option for employees and bank details

- Use Atlas import only for `companies`.
- Create employees through the app or a seeding script, so password hashing runs.
- Create bank details through the API or a seeding script, so encryption runs.

How to prepare ObjectId values

- Replace every placeholder like `64f000000000000000000001` with a real MongoDB ObjectId string.
- Keep matching references:
  - `employees[].compnayId` must point to an existing company `_id`
  - `bankdetails[].employee` must point to an existing employee `_id`
  - `bankdetails[].companyId` must point to an existing company `_id`
