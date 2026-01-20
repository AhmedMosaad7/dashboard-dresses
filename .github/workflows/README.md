# GitHub Actions Workflows

## Vercel Deployment

This workflow automatically deploys the application to Vercel when code is pushed to main branches.

### Required Secrets

To use this workflow, you need to configure the following secrets in your GitHub repository:

1. **VERCEL_TOKEN**: Your Vercel authentication token
   - Get it from: https://vercel.com/account/tokens
   - Create a new token with appropriate permissions

2. **VERCEL_ORG_ID**: Your Vercel organization ID
   - Find it in: Vercel Dashboard → Settings → General
   - Or run: `vercel whoami` and check your account settings

3. **VERCEL_PROJECT_ID**: Your Vercel project ID
   - Find it in: Vercel Dashboard → Your Project → Settings → General
   - Or in the `.vercel/project.json` file after running `vercel link`

### Setting up Secrets

1. Go to your GitHub repository
2. Navigate to **Settings** → **Secrets and variables** → **Actions**
3. Click **New repository secret**
4. Add each secret with the exact names above

### Alternative: Using Vercel CLI

If you prefer to use Vercel's built-in GitHub integration:

1. Go to your Vercel project dashboard
2. Navigate to **Settings** → **Git**
3. Connect your GitHub repository
4. Vercel will automatically deploy on push (no GitHub Actions needed)

### Workflow Behavior

- **Triggers**: Pushes to `main`, `master`, or `develop` branches
- **Build**: Runs `npm ci` and `npm run build` before deployment
- **Deployment**: Deploys to Vercel production environment

### Troubleshooting

**Error: "Input required and not supplied: vercel-token"**
- Make sure all three secrets are configured in GitHub repository settings
- Verify secret names match exactly (case-sensitive)
- Check that secrets are not empty

**Error: "Project not found"**
- Verify `VERCEL_PROJECT_ID` is correct
- Ensure the token has access to the project
- Check that `VERCEL_ORG_ID` matches your organization
