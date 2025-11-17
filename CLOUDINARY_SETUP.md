# Cloudinary Setup Guide

This guide explains how to set up Cloudinary for uploading dress photos in the application.

## Prerequisites

You need a Cloudinary account. If you don't have one, sign up at [https://cloudinary.com](https://cloudinary.com).

## Configuration Steps

### 1. Get Your Cloudinary Credentials

After logging into your Cloudinary dashboard:

1. Navigate to the Dashboard (https://cloudinary.com/console)
2. Find your **Cloud Name** in the account details section
3. Copy your **Cloud Name**

### 2. Create Upload Preset

1. Go to Settings → Upload → Upload presets
2. Click "Add upload preset"
3. Set the following:
   - **Preset name**: `dresses` (this must match the preset name used in the code)
   - **Signing Mode**: Select "Unsigned" (this allows uploads from the client-side)
   - **Folder**: (optional) You can specify a folder like "dresses" to organize uploads
4. Click "Save"

### 3. Add Environment Variable

Add the following environment variable to your `.env.local` file:

```env
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your-cloudinary-cloud-name
```

Replace `your-cloudinary-cloud-name` with the Cloud Name you copied from step 1.

**Important**: The `NEXT_PUBLIC_` prefix is required because this variable is used in client-side code.

## Usage

Once configured, the dress creation and edit pages will automatically upload photos to Cloudinary when users select images.

### How It Works

1. Users select one or more images using the file input
2. Each image is uploaded to Cloudinary individually
3. Cloudinary returns a secure URL for each uploaded image
4. These URLs are stored in the database as part of the dress record

### Upload Limitations

By default, Cloudinary free tier includes:
- 25 GB storage
- 25 GB bandwidth per month
- 10 transformations per month

You can modify upload settings in your Cloudinary dashboard to:
- Set maximum file size
- Restrict file types
- Enable automatic optimization
- Add transformations (resize, crop, etc.)

## Troubleshooting

### Upload Fails with "Invalid API Key"

Make sure your Cloud Name is correct and the environment variable is properly set with the `NEXT_PUBLIC_` prefix.

### Upload Fails with "Invalid Upload Preset"

Ensure you created an upload preset named `dresses` and set it to "Unsigned" mode.

### Photos Don't Display

Check that:
1. The Cloudinary URLs are being saved correctly in the database
2. Your Cloudinary account is active
3. The URLs haven't expired (Cloudinary URLs don't expire by default unless configured)

## Security Considerations

**Important**: Since we're using unsigned upload presets for client-side uploads, anyone with your Cloud Name and preset name could potentially upload files to your Cloudinary account.

To improve security:

1. **Enable Auto-Moderation**: In Cloudinary settings, enable automatic moderation to prevent inappropriate content
2. **Set Upload Limits**: Configure maximum file size and upload rate limits
3. **Use Signed Uploads** (recommended for production): This requires implementing server-side upload handling but provides much better security
4. **Monitor Usage**: Regularly check your Cloudinary dashboard for unexpected usage

## Production Recommendations

For production environments, consider:

1. **Signed Uploads**: Implement server-side signed upload URLs for better security
2. **Image Optimization**: Enable automatic format selection (f_auto) and quality optimization (q_auto)
3. **CDN Configuration**: Configure your domain for better performance
4. **Backup Strategy**: Regularly backup your Cloudinary media library

## Related Files

- `app/(dashboard)/dresses/new/page.tsx` - New dress form with photo upload
- `app/(dashboard)/dresses/[id]/edit/page.tsx` - Edit dress form with photo upload
- `app/(dashboard)/dresses/[id]/page.tsx` - Dress details view displaying photos





