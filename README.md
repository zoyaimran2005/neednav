# NeedNavigator

NeedNavigator connects people who need help with donors and volunteers. An admin checks every case before donors can see it.

## Features

- **Accounts:** sign up with email or Google, verify your email, reset your password, edit your profile
- **Cases:** recipients submit, edit and delete cases, and admins verify or reject them
- **Donations:** donors pledge to verified cases, and admins mark pledges as received (no real payments)
- **Volunteer offers:** volunteers add, edit and delete offers, and admins match them
- **Search and filters** on cases, donations and volunteer offers
- **Dashboard** with live numbers and notifications from the database

## Who can do what

| Role | Cases | Donations | Volunteer offers |
| --- | --- | --- | --- |
| Recipient | Add, and manage their own until verified | No access | View open offers |
| Donor | View verified cases | Add, and manage their own until received | No access |
| Volunteer | View verified cases | No access | Add, and manage their own |
| Admin | View, edit, verify, reject, delete | View all, mark as received, delete | View, edit, match, delete |

People choose recipient, donor or volunteer when they sign up. Nobody can sign up as an admin.

## How to run the app

You need Node.js 22 or newer and a MongoDB database, such as a free MongoDB Atlas cluster.

1. Install the packages: `npm install`
2. Create a file named `.env.local` in the project folder:

   ```
   MONGODB_URI=your MongoDB connection string
   AUTH_SECRET=any long random text
   APP_URL=http://localhost:3000
   GMAIL_USER=the Gmail address that sends the emails
   GMAIL_APP_PASSWORD=its app password
   AUTH_GOOGLE_ID=from Google Cloud
   AUTH_GOOGLE_SECRET=from Google Cloud
   DEMO_PASSWORD=a password for the sample accounts
   ```

3. Add the sample records: `npm run seed`
4. Start the app: `npm run dev`
5. Open http://localhost:3000

## Sample accounts

`npm run seed` creates made-up people. They all use the `DEMO_PASSWORD` from your `.env.local`.

| Role | Email |
| --- | --- |
| Admin | `admin@demo.neednav.test` |
| Recipient | `recipient@demo.neednav.test` |
| Donor | `donor@demo.neednav.test` |
| Volunteer | `volunteer@demo.neednav.test` |

## Database

| Collection | Holds | Linked to |
| --- | --- | --- |
| users | Accounts, profiles and roles | |
| cases | Requests for help | The recipient |
| donations | Pledges | The case and the donor |
| volunteeroffers | Offers of time and skills | The volunteer |
| notifications | Dashboard messages | The user |

## Built with

Next.js, Tailwind CSS, MongoDB with Mongoose, Auth.js and Zod
