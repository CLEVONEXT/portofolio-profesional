# EmailJS template - copy/paste

Create a template in the EmailJS dashboard, then use these values.

## Template settings

- **Template name:** `CLEVONEXT Portfolio Contact`
- **To email:** `{{to_email}}`
- **From name:** `CLEVONEXT Portfolio`
- **Reply-To:** `{{reply_to}}`
- **Subject:** `Portfolio inquiry from {{from_name}}`

## HTML content

Paste this into the EmailJS template editor:

```html
<div style="margin:0;padding:24px;background:#f3f4f6;font-family:Arial,sans-serif;color:#191919;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:620px;margin:0 auto;background:#ffffff;border-radius:12px;border:1px solid #e5e3dd;">
    <tr>
      <td style="padding:28px;">
        <h1 style="margin:0 0 8px;font-size:22px;">New portfolio inquiry</h1>
        <p style="margin:0 0 24px;color:#686868;font-size:14px;">A new message was submitted from your portfolio contact form.</p>

        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="font-size:14px;">
          <tr>
            <td style="padding:10px 12px;background:#f6f5f1;border-radius:8px 8px 0 0;width:110px;font-weight:bold;">Name</td>
            <td style="padding:10px 12px;background:#f6f5f1;border-radius:8px 8px 0 0;">{{from_name}}</td>
          </tr>
          <tr>
            <td style="padding:10px 12px;border:1px solid #ecebe6;width:110px;font-weight:bold;">Email</td>
            <td style="padding:10px 12px;border:1px solid #ecebe6;">{{from_email}}</td>
          </tr>
        </table>

        <h2 style="margin:24px 0 8px;font-size:16px;">Message</h2>
        <div style="padding:16px;border:1px solid #e5e3dd;border-radius:8px;line-height:1.6;white-space:pre-wrap;">{{message}}</div>

        <p style="margin:24px 0 0;color:#686868;font-size:13px;">
          Reply directly to this email to respond to {{from_name}}.
        </p>
      </td>
    </tr>
  </table>
</div>
```

## Plain-text content

Use this in the plain-text section if the template editor provides one:

```text
New portfolio inquiry

Name: {{from_name}}
Email: {{from_email}}

Message:
{{message}}

Reply directly to this email to respond to {{from_name}}.
```

## Required variables

| Variable | Source |
| --- | --- |
| `to_email` | Portfolio owner email |
| `from_name` | Contact form name |
| `from_email` | Contact form email |
| `reply_to` | Contact form email |
| `message` | Contact form message |

## Environment

The service ID is:

```text
VITE_EMAILJS_SERVICE_ID=service_evx3jqm
```

Add the remaining values from the EmailJS dashboard:

```text
VITE_EMAILJS_TEMPLATE_ID=your_template_id
VITE_EMAILJS_PUBLIC_KEY=your_public_key
```

Restart `npm run dev` after changing `.env`.
