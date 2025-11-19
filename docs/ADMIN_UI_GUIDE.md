# Admin Dashboard - Visual UI Guide

## 🎨 Dashboard Layout

```
┌────────────────────────────────────────────────────────────────────────┐
│  Admin PR Review Dashboard                          [Sync] [Sign Out]  │
│  Manage mentors, review PRs, and oversee the entire review system      │
├────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  [📊 Overview] [🔍 PR Reviews] [👥 Mentors] [➕ Assign PR]            │
│  ═══════════                                                            │
└────────────────────────────────────────────────────────────────────────┘
```

## Tab 1: Overview (Statistics Dashboard)

```
┌─────────────────────────────────────────────────────────────────────┐
│                                                                      │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐           │
│  │  Total   │  │ Premium  │  │ Reviewed │  │ Pending  │           │
│  │   PRs    │  │   PRs    │  │   PRs    │  │   PRs    │           │
│  │   125    │  │    89    │  │    67    │  │    58    │           │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘           │
│                                                                      │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐           │
│  │  Total   │  │   Avg    │  │   Spam   │  │  Active  │           │
│  │ Reviews  │  │  Rating  │  │   Flags  │  │ Mentors  │           │
│  │   234    │  │  7.2/10  │  │    12    │  │    8     │           │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘           │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

**Color Coding:**
- Total PRs: Blue (#3B82F6)
- Premium PRs: Orange (#F59E0B)
- Reviewed: Green (#10B981)
- Pending: Red (#EF4444)
- Total Reviews: Purple (#8B5CF6)
- Avg Rating: Pink (#EC4899)
- Spam Flags: Rose (#F43F5E)
- Active Mentors: Cyan (#06B6D4)

## Tab 2: PR Reviews (Management Interface)

```
┌─────────────────────────────────────────────────────────────────────┐
│                                                                      │
│  [Filter: All PRs ▼]  [Search: contributor, repo, or title......]  │
│                                                                      │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │ Contrib │ Repository │    PR    │ Rating │ Reviews │  Actions│  │
│  ├─────────┼────────────┼──────────┼────────┼─────────┼─────────┤  │
│  │ alice   │ org/repo1  │ #123     │⭐ 8.5  │ 3       │[Review] │  │
│  │         │            │ Fix bug  │ 🟢     │         │[Delete] │  │
│  ├─────────┼────────────┼──────────┼────────┼─────────┼─────────┤  │
│  │ bob     │ org/repo2  │ #456     │⭐ 6.0  │ 2 🚩1   │[Review] │  │
│  │         │            │ Feature  │ 🟡     │         │[Delete] │  │
│  ├─────────┼────────────┼──────────┼────────┼─────────┼─────────┤  │
│  │ carol   │ org/repo3  │ #789     │⭐ 4.2  │ 5       │[Review] │  │
│  │         │            │ Update   │ 🟠     │         │[Delete] │  │
│  └─────────┴────────────┴──────────┴────────┴─────────┴─────────┘  │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

**Filter Options:**
- All PRs
- Premium Only
- Reviewed
- Pending Review
- Spam Flagged

**Rating Colors:**
- 🟢 8.0-10.0: Excellent (Green gradient)
- 🟡 6.0-7.9: Good (Yellow gradient)
- 🟠 4.0-5.9: Needs Improvement (Orange gradient)
- 🔴 1.0-3.9: Poor (Red gradient)

## Review Modal

```
┌────────────────────────────────────────────────────────┐
│  Review PR #123                                    [X] │
├────────────────────────────────────────────────────────┤
│                                                         │
│  Contributor: alice                                     │
│  Repository: org/repo1                                  │
│                                                         │
│  ┌─────────────────────────────────────────────────┐   │
│  │ Existing Reviews (3)                            │   │
│  ├─────────────────────────────────────────────────┤   │
│  │ John Mentor        ⭐ 9/10                      │   │
│  │ "Excellent work! Clean code."                   │   │
│  │                                                 │   │
│  │ Jane Admin         ⭐ 8/10                      │   │
│  │ "Good implementation"                           │   │
│  │                                                 │   │
│  │ Mike Mentor        ⭐ 8/10 🚩 Marked as spam    │   │
│  └─────────────────────────────────────────────────┘   │
│                                                         │
│  Rating (1-10) *                                        │
│  [  5  ]                                                │
│                                                         │
│  Comments (optional)                                    │
│  ┌─────────────────────────────────────────────────┐   │
│  │                                                 │   │
│  │                                                 │   │
│  └─────────────────────────────────────────────────┘   │
│                                                         │
│  [✓] Flag as spam                                       │
│                                                         │
│  [ Submit Review ]  [ Cancel ]                          │
│                                                         │
└────────────────────────────────────────────────────────┘
```

## Tab 3: Mentors (User Management)

```
┌─────────────────────────────────────────────────────────────────────┐
│                                                                      │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │ Name    │ GitHub     │ Email        │ Role   │ Reviews │ Joined│  │
│  ├─────────┼────────────┼──────────────┼────────┼─────────┼───────┤  │
│  │ John D. │ @johndev   │ john@e.com   │[Admin▼]│   45    │1/1/24 │  │
│  ├─────────┼────────────┼──────────────┼────────┼─────────┼───────┤  │
│  │ Jane S. │ @janes     │ jane@e.com   │[Mentor▼│   32    │2/1/24 │  │
│  ├─────────┼────────────┼──────────────┼────────┼─────────┼───────┤  │
│  │ Alice K │ @alicek    │ alice@e.com  │[User▼] │    0    │3/1/24 │  │
│  └─────────┴────────────┴──────────────┴────────┴─────────┴───────┘  │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

**Role Dropdown Options:**
- User (gray)
- Mentor (blue)
- Admin (orange)

## Tab 4: Assign PR (Creation Form)

```
┌─────────────────────────────────────────────────────────┐
│        Assign PR to Mentor                              │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  Mentor *                                                │
│  [Select mentor...                               ▼]     │
│                                                          │
│  Contributor Username *                                  │
│  [github-handle                                   ]     │
│                                                          │
│  Repository Slug *                                       │
│  [owner/repository                                ]     │
│                                                          │
│  PR Number *                                             │
│  [123                                             ]     │
│                                                          │
│  PR Title (optional)                                     │
│  [                                                ]     │
│                                                          │
│  PR URL (optional)                                       │
│  [https://github.com/owner/repo/pull/123          ]     │
│                                                          │
│  [✓] Mark as Premium PR                                 │
│                                                          │
│  [  Assign PR to Mentor  ]                              │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

## Header Section (Always Visible)

```
┌────────────────────────────────────────────────────────────┐
│  🔥 Admin PR Review Dashboard              👤 Admin Name  │
│     Manage mentors, review PRs, oversee...                │
│                                                            │
│                              [🔄 Sync PRs] [🚪 Sign Out]  │
└────────────────────────────────────────────────────────────┘
```

## Error/Success Messages

### Error Banner
```
┌────────────────────────────────────────────────────────┐
│ ⚠️ Unable to load PRs. Please try again.               │
└────────────────────────────────────────────────────────┘
```
**Style**: Red background, light red text

### Success Banner
```
┌────────────────────────────────────────────────────────┐
│ ✅ Synced premium PRs in 2.3s – 5 new PRs added        │
└────────────────────────────────────────────────────────┘
```
**Style**: Green background, light green text

## Loading States

### Initial Load
```
┌────────────────────────────────────────┐
│                                         │
│        Loading admin dashboard…         │
│                                         │
└────────────────────────────────────────┘
```

### Tab Content Loading
```
┌────────────────────────────────────────┐
│  Statistics                             │
│                                         │
│  [Shimmer effect on stat cards]         │
│                                         │
└────────────────────────────────────────┘
```

### Button Loading
```
[🔄 Syncing PRs…]     (disabled, slightly transparent)
[⏳ Assigning…]       (disabled, slightly transparent)
[⏳ Submitting…]      (disabled, slightly transparent)
```

## Responsive Breakpoints

### Desktop (>1024px)
- 4-column stat grid
- Full-width tables
- Side-by-side forms

### Tablet (768-1023px)
- 2-column stat grid
- Scrollable tables
- Stacked form sections

### Mobile (<767px)
- 1-column stat grid
- Horizontal scroll tables
- Full-width inputs
- Larger tap targets

## Keyboard Navigation

- **Tab**: Navigate between interactive elements
- **Enter**: Submit forms, click buttons
- **Escape**: Close modals
- **Arrow Keys**: Navigate dropdowns

## Accessibility Features

- **ARIA Labels**: Screen reader support
- **Focus Indicators**: Visible focus states
- **Color Contrast**: WCAG AA compliant
- **Keyboard Navigation**: Full keyboard support
- **Semantic HTML**: Proper heading hierarchy

## Animation Effects

### Transitions
- Tab switching: 0.2s fade
- Hover effects: 0.2s scale
- Modal open/close: 0.3s fade + scale
- Button states: 0.15s color

### Hover Effects
- Tables: Row highlight on hover
- Buttons: Slight scale increase + shadow
- Cards: Border glow effect
- Links: Color change + underline

## Icon Guide

- 📊 Overview/Statistics
- 🔍 Search/Review
- 👥 Users/Mentors
- ➕ Add/Create
- ⭐ Rating
- 🚩 Spam Flag
- 🟢 Excellent (8-10)
- 🟡 Good (6-7.9)
- 🟠 Needs Work (4-5.9)
- 🔴 Poor (1-3.9)
- ✅ Success
- ⚠️ Warning
- ❌ Error
- 🔄 Sync/Refresh
- 🚪 Sign Out

## Print Styles

When printing the dashboard:
- Hide interactive elements (buttons, forms)
- Show all collapsed sections
- Black and white optimization
- Page break after each section

---

**Note**: All measurements and colors are approximate. Actual implementation may vary slightly based on browser and screen size.
