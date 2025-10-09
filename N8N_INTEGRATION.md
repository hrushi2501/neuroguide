# n8n Integration for Bill Reminders

This document explains how to set up automated bill reminders using n8n workflows.

## Overview

FinGuide integrates with n8n to:
1. Export bill data to Google Sheets
2. Send automated email reminders (24 hours and 12 hours before due date)

## Setup Instructions

### Step 1: Create n8n Workflow for Google Sheets Export

1. Create a new workflow in n8n
2. Add a **Webhook** node as the trigger
   - Method: POST
   - Path: `/webhook/finguide-bills`
   - Response Mode: Respond Immediately

3. Add a **Google Sheets** node
   - Operation: Append Row
   - Configure your Google Sheets credentials
   - Map fields from webhook data:
     - Column A: `{{ $json.exportedAt }}` (Export Date)
     - Column B: `{{ $json.user.email }}` (User Email)
     - Column C: `{{ $json.user.username }}` (Username)
     - Column D: `{{ $json.bills[0].name }}` (Bill Name)
     - Column E: `{{ $json.bills[0].dueDate }}` (Due Date)
     - Column F: `{{ $json.bills[0].status }}` (Status)

### Step 2: Create n8n Workflow for Email Reminders

1. Create another workflow in n8n
2. Add a **Schedule Trigger** node
   - Run: Every day at 9:00 AM

3. Add a **Google Sheets** node
   - Operation: Read Rows
   - Read all bill data

4. Add a **Function** node to filter bills
```javascript
const today = new Date();
const bills = [];

for (const item of $input.all()) {
  const bill = item.json;
  const dueDate = new Date(bill.dueDate);
  const hoursUntilDue = (dueDate - today) / (1000 * 60 * 60);
  
  // Send reminder if due in 24 hours or 12 hours
  if (hoursUntilDue <= 24 && hoursUntilDue > 23) {
    bills.push({ ...bill, urgency: '24 hours' });
  } else if (hoursUntilDue <= 12 && hoursUntilDue > 11) {
    bills.push({ ...bill, urgency: '12 hours' });
  }
}

return bills;
```

5. Add a **Gmail** node (or any email service)
   - To: `{{ $json.userEmail }}`
   - Subject: `Bill Reminder: {{ $json.billName }} due in {{ $json.urgency }}`
   - Body:
```
Hi {{ $json.username }},

This is a friendly reminder that your {{ $json.billName }} is due in {{ $json.urgency }}.

Payment Details:
- Amount: ${{ $json.amount }}
- Due Date: {{ $json.dueDate }}
- Status: {{ $json.status }}

Please ensure payment is made on time to avoid any late fees.

Best regards,
FinGuide Team
```

## Using the Endpoints

### Export Bills to n8n

```javascript
POST /api/n8n/export-bills
Content-Type: application/json

{
  "userId": "user_12345",
  "n8nWebhookUrl": "https://your-n8n-instance.com/webhook/finguide-bills"
}
```

Response:
```json
{
  "message": "Bills exported successfully to n8n",
  "billCount": 5,
  "transactionCount": 12
}
```

### Configure Reminder Settings

```javascript
POST /api/n8n/configure-reminders
Content-Type: application/json

{
  "userId": "user_12345",
  "webhookUrl": "https://your-n8n-instance.com/webhook/finguide-bills",
  "reminderTimes": [24, 12]  // Hours before due date
}
```

## Data Structure Sent to n8n

```json
{
  "user": {
    "email": "[email protected]",
    "username": "johndoe",
    "userId": "user_12345"
  },
  "bills": [
    {
      "name": "Pay Rent",
      "description": "Monthly rent payment",
      "dueDate": "2025-11-01T00:00:00Z",
      "status": "todo",
      "createdAt": "2025-10-01T12:00:00Z"
    }
  ],
  "transactions": [
    {
      "merchant": "PG&E Electric",
      "amount": "150.00",
      "date": "2025-10-15T00:00:00Z",
      "category": "Bills",
      "note": null
    }
  ],
  "exportedAt": "2025-10-09T22:00:00Z"
}
```

## Notes

- The system filters transactions with category="Bills" or merchants containing "bill", "rent", or "insurance"
- Tasks are filtered by title containing "bill", "pay", or "rent"
- Reminders are sent at 24 hours and 12 hours before due date by default
- You can customize reminder times in the configuration
