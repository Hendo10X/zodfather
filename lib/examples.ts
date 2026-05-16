export type Example = {
  slug: string
  title: string
  description: string
  category: string
  name: string
  json: string
}

export const EXAMPLES: Example[] = [
  {
    slug: "user",
    title: "User profile",
    category: "Auth",
    description: "Auth payload with email, UUID, ISO timestamps, nested address.",
    name: "user",
    json: `{
  "id": "9f9e51d9-22b3-4f7a-8d11-9b4ed8bd1c2a",
  "email": "vito@corleone.family",
  "displayName": "Don Vito",
  "age": 53,
  "isMember": true,
  "website": "https://corleone.family",
  "joinedAt": "2024-08-12T14:00:00Z",
  "address": {
    "street": "120 Mulberry St",
    "city": "New York",
    "zip": "10013"
  },
  "tags": ["family", "business"]
}`,
  },
  {
    slug: "stripe-charge",
    title: "Stripe charge",
    category: "Payments",
    description: "Trimmed Stripe charge with monetary fields and metadata.",
    name: "charge",
    json: `{
  "id": "ch_3Os1Vw2eZvKYlo2C1Yk9z3qe",
  "object": "charge",
  "amount": 4200,
  "currency": "usd",
  "captured": true,
  "paid": true,
  "receipt_url": "https://pay.stripe.com/receipts/abc",
  "customer": "cus_QbX2x7yPq",
  "created": 1722864000
}`,
  },
  {
    slug: "stripe-customer",
    title: "Stripe customer",
    category: "Payments",
    description: "Customer with billing address and default payment method.",
    name: "customer",
    json: `{
  "id": "cus_QbX2x7yPq",
  "object": "customer",
  "email": "ada@example.com",
  "name": "Ada Lovelace",
  "phone": "+14155550123",
  "balance": 0,
  "currency": "usd",
  "delinquent": false,
  "default_source": "card_1Os1Vw2eZvKYlo2C",
  "address": {
    "line1": "1 Analytical Engine Ln",
    "city": "London",
    "country": "GB",
    "postal_code": "SW1A 1AA"
  }
}`,
  },
  {
    slug: "github-issue",
    title: "GitHub issue",
    category: "DevOps",
    description: "Webhook-shaped issue with optional fields and a user sub-object.",
    name: "issue",
    json: `{
  "id": 1296269,
  "number": 1347,
  "title": "Found a bug",
  "state": "open",
  "html_url": "https://github.com/octocat/Hello-World/issues/1347",
  "user": {
    "login": "octocat",
    "id": 1,
    "avatar_url": "https://github.com/images/error/octocat_happy.gif"
  },
  "labels": ["bug", "good first issue"],
  "body": "I'm having a problem with this."
}`,
  },
  {
    slug: "github-pr",
    title: "GitHub pull request",
    category: "DevOps",
    description: "PR with head/base refs, mergeable flag, and review counts.",
    name: "pullRequest",
    json: `{
  "id": 191568743,
  "number": 1347,
  "title": "Amazing new feature",
  "state": "open",
  "draft": false,
  "merged": false,
  "mergeable": true,
  "html_url": "https://github.com/octocat/Hello-World/pull/1347",
  "head": { "ref": "feature/auth", "sha": "6dcb09b5b" },
  "base": { "ref": "main", "sha": "6dcb09b5b" },
  "user": { "login": "octocat", "id": 1 },
  "comments": 12,
  "review_comments": 5,
  "additions": 248,
  "deletions": 31
}`,
  },
  {
    slug: "tweet",
    title: "Tweet",
    category: "Social",
    description: "Tweet payload with engagement counts and an author object.",
    name: "tweet",
    json: `{
  "id": "1789012345678901234",
  "text": "shipping zodfather today",
  "created_at": "2026-05-16T13:00:00Z",
  "author": {
    "id": "0001",
    "username": "hendo",
    "verified": true
  },
  "metrics": {
    "likes": 142,
    "replies": 7,
    "retweets": 21
  }
}`,
  },
  {
    slug: "discord-message",
    title: "Discord message",
    category: "Social",
    description: "Message with author, attachments, embeds, and reactions.",
    name: "message",
    json: `{
  "id": "334385199974967042",
  "channel_id": "290926798999357250",
  "content": "ship it",
  "timestamp": "2026-05-16T13:01:00Z",
  "edited_timestamp": null,
  "tts": false,
  "mention_everyone": false,
  "pinned": false,
  "author": {
    "id": "53908232506183680",
    "username": "hendo",
    "discriminator": "0001",
    "avatar": "a_bab14f271d565501444b2ca3be944b25"
  },
  "attachments": [],
  "mentions": []
}`,
  },
  {
    slug: "slack-event",
    title: "Slack event",
    category: "Social",
    description: "Slack Events API envelope with team, user, and channel context.",
    name: "slackEvent",
    json: `{
  "token": "z26uFbvR1xHJEdHE1OQiO6t8",
  "team_id": "T061EG9R6",
  "api_app_id": "A0FFV41KK",
  "event": {
    "type": "message",
    "channel": "C024BE91L",
    "user": "U2147483697",
    "text": "Live long and prosper",
    "ts": "1355514523.000005"
  },
  "type": "event_callback",
  "event_id": "Ev0LAN670D",
  "event_time": 1525215129
}`,
  },
  {
    slug: "shopify-product",
    title: "Shopify product",
    category: "Commerce",
    description: "Product with variants, options, and image URLs.",
    name: "product",
    json: `{
  "id": 632910392,
  "title": "IPod Nano - 8GB",
  "vendor": "Apple",
  "product_type": "Cult Products",
  "created_at": "2026-04-10T12:00:00Z",
  "handle": "ipod-nano",
  "status": "active",
  "tags": "Emotive, Flash Memory, MP3, Music",
  "variants": [
    {
      "id": 808950810,
      "title": "Pink",
      "price": "199.00",
      "sku": "IPOD2008PINK",
      "inventory_quantity": 10
    }
  ],
  "options": [{ "id": 594680422, "name": "Title" }]
}`,
  },
  {
    slug: "order",
    title: "Order / checkout",
    category: "Commerce",
    description: "Customer order with line items, totals, and shipping address.",
    name: "order",
    json: `{
  "id": "ord_9f9e51d9",
  "number": "1042",
  "email": "buyer@example.com",
  "currency": "usd",
  "subtotal": 8400,
  "shipping": 600,
  "tax": 720,
  "total": 9720,
  "placedAt": "2026-05-15T18:30:00Z",
  "items": [
    {
      "sku": "BOOK-001",
      "name": "Domain-Driven Design",
      "quantity": 2,
      "unitPrice": 4200
    }
  ],
  "shippingAddress": {
    "line1": "1 Market St",
    "city": "San Francisco",
    "postalCode": "94105",
    "country": "US"
  }
}`,
  },
  {
    slug: "invoice",
    title: "Invoice",
    category: "Commerce",
    description: "B2B invoice with due date, line items, and tax breakdown.",
    name: "invoice",
    json: `{
  "id": "inv_3Nf7y2eZvK",
  "number": "INV-2026-0042",
  "status": "open",
  "currency": "usd",
  "amount_due": 12000,
  "amount_paid": 0,
  "amount_remaining": 12000,
  "due_date": "2026-06-01T00:00:00Z",
  "issued_at": "2026-05-01T00:00:00Z",
  "customer": { "id": "cus_QbX2x7yPq", "email": "ops@acme.co" },
  "lines": [
    {
      "description": "Pro plan, May 2026",
      "quantity": 1,
      "unit_amount": 12000
    }
  ]
}`,
  },
  {
    slug: "shipment",
    title: "Shipment tracking",
    category: "Commerce",
    description: "Tracking event stream with carrier, status, and waypoints.",
    name: "shipment",
    json: `{
  "tracking_number": "1Z999AA10123456784",
  "carrier": "ups",
  "status": "in_transit",
  "estimated_delivery": "2026-05-19T00:00:00Z",
  "origin": { "city": "Memphis", "country": "US" },
  "destination": { "city": "Berlin", "country": "DE" },
  "events": [
    {
      "timestamp": "2026-05-16T08:30:00Z",
      "status": "departed_facility",
      "location": "Louisville, KY"
    }
  ]
}`,
  },
  {
    slug: "spotify-track",
    title: "Spotify track",
    category: "Media",
    description: "Track with album, artists, duration, and external IDs.",
    name: "track",
    json: `{
  "id": "11dFghVXANMlKmJXsNCbNl",
  "name": "Cut To The Feeling",
  "duration_ms": 207959,
  "explicit": false,
  "popularity": 60,
  "preview_url": "https://p.scdn.co/mp3-preview/abc",
  "artists": [
    { "id": "6sFIWsNpZYqfjUpaCgueju", "name": "Carly Rae Jepsen" }
  ],
  "album": {
    "id": "0tGPJ0bkWOUmH7MEOR77qc",
    "name": "Cut To The Feeling",
    "release_date": "2017-05-26"
  }
}`,
  },
  {
    slug: "youtube-video",
    title: "YouTube video",
    category: "Media",
    description: "Video resource with snippet, statistics, and thumbnail set.",
    name: "video",
    json: `{
  "kind": "youtube#video",
  "id": "dQw4w9WgXcQ",
  "snippet": {
    "publishedAt": "2009-10-25T06:57:33Z",
    "channelId": "UCuAXFkgsw1L7xaCfnd5JJOw",
    "title": "Never Gonna Give You Up",
    "description": "The official video",
    "thumbnails": {
      "default": { "url": "https://i.ytimg.com/vi/dQw4w9WgXcQ/default.jpg" }
    },
    "tags": ["rick astley", "official video"]
  },
  "statistics": {
    "viewCount": "1500000000",
    "likeCount": "16000000"
  }
}`,
  },
  {
    slug: "weather",
    title: "Weather conditions",
    category: "Data",
    description: "Current weather with temperature, wind, and condition codes.",
    name: "weather",
    json: `{
  "location": { "city": "Reykjavík", "country": "IS", "lat": 64.1466, "lon": -21.9426 },
  "observedAt": "2026-05-16T12:00:00Z",
  "temperatureC": 7.4,
  "feelsLikeC": 4.1,
  "humidity": 72,
  "windKph": 24.3,
  "conditionCode": "partly_cloudy",
  "isDay": true
}`,
  },
  {
    slug: "openai-completion",
    title: "OpenAI chat completion",
    category: "AI",
    description: "Streaming-shaped chat response with choices and token usage.",
    name: "completion",
    json: `{
  "id": "chatcmpl-9f9e51d9",
  "object": "chat.completion",
  "created": 1722864000,
  "model": "gpt-4o-mini",
  "choices": [
    {
      "index": 0,
      "message": { "role": "assistant", "content": "Hello!" },
      "finish_reason": "stop"
    }
  ],
  "usage": {
    "prompt_tokens": 24,
    "completion_tokens": 9,
    "total_tokens": 33
  }
}`,
  },
  {
    slug: "anthropic-message",
    title: "Anthropic message",
    category: "AI",
    description: "Claude message response with content blocks and stop reason.",
    name: "message",
    json: `{
  "id": "msg_01XFDUDYJgAACzvnptvVoYEL",
  "type": "message",
  "role": "assistant",
  "model": "claude-opus-4-7",
  "content": [
    { "type": "text", "text": "Hi! My name is Claude." }
  ],
  "stop_reason": "end_turn",
  "stop_sequence": null,
  "usage": { "input_tokens": 10, "output_tokens": 25 }
}`,
  },
  {
    slug: "notion-page",
    title: "Notion page",
    category: "Productivity",
    description: "Page with title, parent reference, and rich-property values.",
    name: "page",
    json: `{
  "object": "page",
  "id": "59833787-2cf9-4fdf-8782-e53db20768a5",
  "created_time": "2026-04-01T17:34:00Z",
  "last_edited_time": "2026-05-16T12:00:00Z",
  "archived": false,
  "parent": { "type": "database_id", "database_id": "d9824bdc" },
  "url": "https://notion.so/Demo-59833787",
  "properties": {
    "Name": { "type": "title", "title": [{ "plain_text": "Demo" }] },
    "Status": { "type": "select", "select": { "name": "In Progress" } }
  }
}`,
  },
  {
    slug: "linear-issue",
    title: "Linear issue",
    category: "Productivity",
    description: "Linear issue with assignee, estimate, and cycle metadata.",
    name: "issue",
    json: `{
  "id": "9cfb482a",
  "identifier": "ENG-142",
  "title": "Refactor billing pipeline",
  "description": "Move usage aggregation to background worker.",
  "priority": 2,
  "estimate": 5,
  "state": { "name": "In Progress", "type": "started" },
  "assignee": { "id": "u_001", "name": "Henderson" },
  "createdAt": "2026-05-10T09:00:00Z",
  "url": "https://linear.app/team/issue/ENG-142"
}`,
  },
  {
    slug: "jira-ticket",
    title: "Jira ticket",
    category: "Productivity",
    description: "Issue fields with status, priority, and reporter/assignee.",
    name: "ticket",
    json: `{
  "key": "PROJ-1042",
  "self": "https://your-domain.atlassian.net/rest/api/3/issue/10042",
  "fields": {
    "summary": "Login button misaligned on iPad",
    "issuetype": { "name": "Bug" },
    "priority": { "name": "High" },
    "status": { "name": "To Do" },
    "reporter": { "displayName": "QA Bot", "emailAddress": "qa@acme.co" },
    "assignee": null,
    "labels": ["mobile", "ui"]
  }
}`,
  },
  {
    slug: "calendar-event",
    title: "Calendar event",
    category: "Productivity",
    description: "Event with start/end, attendees, conferencing, and reminders.",
    name: "event",
    json: `{
  "id": "evt_2cf94fdf",
  "summary": "Q3 planning",
  "description": "Quarterly roadmap review.",
  "location": "Zoom",
  "start": { "dateTime": "2026-07-01T15:00:00Z", "timeZone": "UTC" },
  "end": { "dateTime": "2026-07-01T16:00:00Z", "timeZone": "UTC" },
  "attendees": [
    { "email": "ada@example.com", "responseStatus": "accepted" }
  ],
  "conferenceData": {
    "joinUrl": "https://zoom.us/j/12345"
  }
}`,
  },
  {
    slug: "gmail-message",
    title: "Gmail message",
    category: "Productivity",
    description: "Email metadata with from/to headers and label IDs.",
    name: "email",
    json: `{
  "id": "18ce6b1cd4567890",
  "threadId": "18ce6b1cd4567890",
  "labelIds": ["INBOX", "IMPORTANT"],
  "snippet": "Welcome to Zodfather...",
  "internalDate": "1722864000000",
  "headers": {
    "from": "noreply@zodfather.dev",
    "to": "you@example.com",
    "subject": "Welcome"
  },
  "sizeEstimate": 12450
}`,
  },
  {
    slug: "aws-s3-event",
    title: "AWS S3 event",
    category: "Infra",
    description: "S3 PUT notification with bucket, object, and request metadata.",
    name: "s3Event",
    json: `{
  "Records": [
    {
      "eventVersion": "2.1",
      "eventSource": "aws:s3",
      "awsRegion": "us-east-1",
      "eventTime": "2026-05-16T12:00:00.000Z",
      "eventName": "ObjectCreated:Put",
      "s3": {
        "bucket": { "name": "uploads", "arn": "arn:aws:s3:::uploads" },
        "object": {
          "key": "users/123/avatar.png",
          "size": 49152,
          "eTag": "0123456789abcdef0123456789abcdef"
        }
      }
    }
  ]
}`,
  },
  {
    slug: "analytics-event",
    title: "Analytics event",
    category: "Data",
    description: "Product analytics event with user, props, and context.",
    name: "analyticsEvent",
    json: `{
  "event": "Order Completed",
  "userId": "u_001",
  "anonymousId": "a_abc123",
  "timestamp": "2026-05-16T12:00:00Z",
  "properties": {
    "orderId": "ord_9f9e51d9",
    "total": 9720,
    "currency": "usd",
    "items": 3
  },
  "context": {
    "ip": "92.51.18.20",
    "userAgent": "Mozilla/5.0",
    "page": { "url": "https://acme.co/checkout/complete" }
  }
}`,
  },
  {
    slug: "blog-post",
    title: "Blog post",
    category: "Content",
    description: "CMS-shaped post with author, tags, and cover image.",
    name: "post",
    json: `{
  "id": "p_2cf94fdf",
  "slug": "shipping-zodfather",
  "title": "Shipping Zodfather",
  "excerpt": "How I built a JSON to Zod converter in a day.",
  "publishedAt": "2026-05-16T08:00:00Z",
  "readingTimeMinutes": 6,
  "coverImage": "https://cdn.zodfather.dev/og/shipping.png",
  "author": {
    "name": "Henderson",
    "url": "https://hendo.dev"
  },
  "tags": ["typescript", "zod", "indie"]
}`,
  },
  {
    slug: "comment-thread",
    title: "Comment thread",
    category: "Content",
    description: "Threaded comment with replies, scoring, and edit history.",
    name: "comment",
    json: `{
  "id": "c_001",
  "parentId": null,
  "author": { "id": "u_001", "username": "hendo" },
  "body": "First!",
  "score": 12,
  "createdAt": "2026-05-16T12:00:00Z",
  "editedAt": null,
  "replies": [
    {
      "id": "c_002",
      "parentId": "c_001",
      "author": { "id": "u_002", "username": "ada" },
      "body": "Welcome.",
      "score": 3,
      "createdAt": "2026-05-16T12:05:00Z",
      "editedAt": null
    }
  ]
}`,
  },
  {
    slug: "geo-feature",
    title: "GeoJSON feature",
    category: "Data",
    description: "Point feature with geometry and arbitrary property bag.",
    name: "feature",
    json: `{
  "type": "Feature",
  "geometry": {
    "type": "Point",
    "coordinates": [-122.4194, 37.7749]
  },
  "properties": {
    "name": "San Francisco",
    "population": 873965,
    "country": "US"
  }
}`,
  },
  {
    slug: "iot-reading",
    title: "IoT sensor reading",
    category: "Data",
    description: "Device telemetry with battery, signal, and timestamped value.",
    name: "reading",
    json: `{
  "deviceId": "dev_42aa",
  "type": "temperature",
  "value": 22.7,
  "unit": "celsius",
  "battery": 0.84,
  "signal": -67,
  "firmware": "1.4.0",
  "recordedAt": "2026-05-16T12:00:00Z",
  "location": { "lat": 64.1466, "lon": -21.9426 }
}`,
  },
]

export function findExample(slug: string | undefined | null) {
  if (!slug) return undefined
  return EXAMPLES.find((e) => e.slug === slug)
}

export const EXAMPLE_CATEGORIES = Array.from(
  new Set(EXAMPLES.map((e) => e.category))
)
