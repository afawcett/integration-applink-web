# Heroku AppLink – Influencer Campaign Portal

This sample pairs a React frontend with an Express backend to surface Salesforce Campaign data to non-Salesforce users. It relies on Heroku AppLink’s authorized-user mode so the connection to Salesforce is fully managed by AppLink—no custom OAuth flow or credential handling required. In a real portal you would typically add your own authentication and onboarding flow for influencers; this sample keeps the focus on the AppLink integration.

![Influencer Campaign Portal UI](images/influencer-portal.png)

![Salesforce Campaigns list](images/salesforce-campaigns.png)

## Prerequisites

- Node.js 20.x
- Salesforce CLI (`sf`)
- Heroku CLI
- Heroku AppLink CLI plugin (`heroku plugins:install @heroku-cli/plugin-applink`)
- Dev Hub org with scratch org creation permissions

## Local Development and Testing

These steps configure a scratch org, obtain Heroku AppLink credentials, and run the app locally.

### 1. Salesforce Scratch Org and Sample Data

```bash
# From the repository root
sf org create scratch --definition-file config/project-scratch-def.json --alias influencerPortal --set-default

# Import sample Campaign data (Campaigns, Contacts, CampaignMembers)
./bin/data.sh influencerPortal

# Deploy and assign the permission set required to manage AppLink
sf project deploy start --metadata PermissionSet:ManageHerokuAppLink --target-org influencerPortal
sf org assign permset --name ManageHerokuAppLink --target-org influencerPortal

# Generate a password for the scratch org admin (needed for the AppLink authorization browser flow)
sf org generate password --target-org influencerPortal
```

### 2. Create a Heroku App and Capture AppLink Credentials

```bash
# Create a Heroku app (let Heroku choose the name)
heroku create

# Install the Heroku AppLink add-on
heroku addons:create heroku-applink --wait

# Authorize the scratch org (uses the username/password generated above)
heroku salesforce:authorizations:add influencerPortal -l https://test.salesforce.com

# Allow the app to enumerate the connections when running locally
heroku config:set CONNECTION_MARKETING=influencerPortal
heroku config:set HEROKU_APP_ID="$(heroku apps:info --json | jq -r '.app.id')"

# Download environment variables for local development
heroku config --shell > .env
```

### 3. Install Dependencies and Run Locally

```bash
npm install
npm run dev
```

The `dev` script runs both the Express backend (`server:dev`) and the Vite dev server (`client:dev`) with live reload.

### 4. Verify the API and UI

```bash
# In a separate terminal
curl http://localhost:5175/api/campaigns
```

Visit http://localhost:5173 to view the influencer portal. The UI should display the Campaigns and related influencers from the scratch org.

## Deploy to Heroku

When you are satisfied with local testing, deploy the React + Express app to a Heroku dyno:

```bash
# Create a Heroku app and install the AppLink add-on
heroku create
heroku addons:create heroku-applink --wait

# Authorize the scratch org (uses the credentials generated earlier)
heroku salesforce:authorizations:add influencerPortal -l https://test.salesforce.com

# Expose the connection name and app ID to the dyno
heroku config:set CONNECTION_MARKETING=influencerPortal
heroku config:set HEROKU_APP_ID="$(heroku apps:info --json | jq -r '.app.id')"

# Commit your changes (if needed) and deploy
git push heroku main

# Open the deployed app
heroku open
```

## Technical Information

- **Front end:** React + Vite hosted on the same Heroku dyno. The Express server serves the production build from `dist/`.
- **Backend:** Express API (`src-server/index.js`) calls Salesforce via the `@heroku/applink` SDK in authorized-user mode.
- **Salesforce data:** Sample Campaign/Contact/CampaignMember data is provided via `./bin/data.sh`.
- **Security:** The portal runs with a single named Salesforce user authorized through Heroku AppLink—no custom OAuth flow or session sharing is required.
