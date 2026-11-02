// Staff role definitions (ported from the design). `slug` is the permission value the API stores on a staff member.
export const ROLES = [
  {
    "id": "terminal-manager",
    "slug": "terminal_manager",
    "name": "Terminal Manager",
    "shortDescription": "Oversees daily terminal operations",
    "summary": "Full operational control over a single terminal. Approves refunds, manages staff on duty, and signs off on daily reconciliation.",
    "permissions": [
      {
        "label": "Manage terminal staff",
        "description": "Add, suspend, or reassign cashiers, dispatchers and agents at this terminal."
      },
      {
        "label": "Approve refunds & overrides",
        "description": "Authorise refunds, ticket changes and manual fare adjustments."
      },
      {
        "label": "Close daily books",
        "description": "Reconcile cashier tills and submit end-of-day reports."
      },
      {
        "label": "View terminal reports",
        "description": "Access revenue, occupancy and parcel reports for the terminal."
      }
    ]
  },
  {
    "id": "route-manager",
    "slug": "route_manager",
    "name": "Route Manager",
    "shortDescription": "Owns routes, fares and schedules",
    "summary": "Plans the network. Maintains routes, stopovers and fare tables, publishes departures and tracks route performance.",
    "permissions": [
      {
        "label": "Manage routes & stopovers",
        "description": "Create routes, set stopover sequence and dwell times."
      },
      {
        "label": "Maintain fare tables",
        "description": "Set fares per fare type with effective dates for each route."
      },
      {
        "label": "Publish departures",
        "description": "Schedule trips for sale and adjust departure times."
      },
      {
        "label": "View route performance",
        "description": "Load factor and revenue by route in Reports."
      }
    ]
  },
  {
    "id": "cashier",
    "slug": "cashier",
    "name": "Cashier",
    "shortDescription": "Sells tickets and handles payments",
    "summary": "Front-line counter staff. Sells tickets, accepts cash and card payments, prints receipts and books parcels.",
    "permissions": [
      {
        "label": "Sell tickets",
        "description": "Issue tickets for scheduled departures."
      },
      {
        "label": "Accept payments",
        "description": "Process cash, card and transfer payments and print receipts."
      },
      {
        "label": "Book parcels",
        "description": "Register parcel shipments at the counter."
      },
      {
        "label": "Request refund",
        "description": "Initiate refund requests that require manager approval."
      }
    ]
  },
  {
    "id": "dispatcher",
    "slug": "dispatcher",
    "name": "Dispatcher",
    "shortDescription": "Schedules and dispatches departures",
    "summary": "Owns the loading bay. Assigns vehicles to trips, manages boarding sequences, and keeps the schedule on time.",
    "permissions": [
      {
        "label": "Assign vehicles to trips",
        "description": "Match buses and drivers to scheduled departures."
      },
      {
        "label": "Manage boarding",
        "description": "Check passengers in, manage standby lists, finalise manifests."
      },
      {
        "label": "Update trip status",
        "description": "Mark trips as boarding, departed, delayed or cancelled."
      },
      {
        "label": "Communicate with drivers",
        "description": "Send dispatch notes and route instructions to drivers."
      }
    ]
  },
  {
    "id": "fleet-manager",
    "slug": "fleet_manager",
    "name": "Fleet Manager",
    "shortDescription": "Manages vehicles and maintenance",
    "summary": "Responsible for the bus fleet. Tracks vehicle health, schedules maintenance, monitors fuel consumption and assigns vehicles to routes.",
    "permissions": [
      {
        "label": "Manage vehicles",
        "description": "Add, retire and edit details for buses in the fleet."
      },
      {
        "label": "Schedule maintenance",
        "description": "Plan service intervals and log repairs."
      },
      {
        "label": "Track fuel & expenses",
        "description": "Record fuel purchases, mileage and operating costs."
      },
      {
        "label": "Assign vehicles to routes",
        "description": "Allocate the fleet across terminals and trip schedules."
      }
    ]
  },
  {
    "id": "auditor",
    "slug": "auditor",
    "name": "Auditor",
    "shortDescription": "Read-only access to financial data",
    "summary": "Independent oversight. Reads every transaction across the company, reconciles cash positions and produces audit reports. Cannot modify operational data.",
    "permissions": [
      {
        "label": "View all transactions",
        "description": "Read-only access to every ticket, parcel and payment record."
      },
      {
        "label": "Reconcile cash positions",
        "description": "Compare cashier tills, bank deposits and reported revenue."
      },
      {
        "label": "Generate audit reports",
        "description": "Produce reconciliation, variance and exception reports."
      },
      {
        "label": "Flag anomalies",
        "description": "Raise tickets for suspicious or out-of-pattern activity."
      }
    ]
  },
  {
    "id": "agent",
    "slug": "agent",
    "name": "Agent",
    "shortDescription": "Sells tickets via remote channels",
    "summary": "Off-terminal sales. Sells tickets and books parcels through agency outlets, kiosks or mobile channels on behalf of the company.",
    "permissions": [
      {
        "label": "Sell tickets remotely",
        "description": "Issue tickets without being on terminal premises."
      },
      {
        "label": "Book parcels",
        "description": "Accept parcels for shipment and generate tracking codes."
      },
      {
        "label": "Earn commission",
        "description": "Track sales tied to agent commission payouts."
      },
      {
        "label": "View own sales",
        "description": "See personal sales history and performance metrics."
      }
    ]
  },
  {
    "id": "driver",
    "slug": "driver",
    "name": "Driver",
    "shortDescription": "Operates assigned vehicles",
    "summary": "Behind the wheel. Sees assigned trips, checks the passenger manifest, marks trip progress and logs fuel and incidents from the road.",
    "permissions": [
      {
        "label": "View assigned trips",
        "description": "See scheduled and active trips assigned to this driver."
      },
      {
        "label": "Manifest access",
        "description": "View the passenger and parcel manifest for active trips."
      },
      {
        "label": "Log trip events",
        "description": "Record departure, arrival, stops and incidents in real time."
      },
      {
        "label": "Submit fuel & expenses",
        "description": "Submit fuel receipts and incidental expenses for reimbursement."
      }
    ]
  },
  {
    "id": "support",
    "slug": "support",
    "name": "Support",
    "shortDescription": "Handles customer enquiries",
    "summary": "Customer-facing problem solver. Handles bookings, complaints and parcel tracking enquiries. Can initiate ticket changes and refunds subject to approval.",
    "permissions": [
      {
        "label": "Look up bookings",
        "description": "Search and view bookings across all terminals."
      },
      {
        "label": "Modify bookings",
        "description": "Change dates, seats or routes on behalf of customers."
      },
      {
        "label": "Initiate refunds",
        "description": "Open refund cases for manager approval."
      },
      {
        "label": "Track parcels",
        "description": "Trace parcels and respond to delivery enquiries."
      }
    ]
  }
]

/** Role definition for an API permission slug (terminal_manager ...), or null when unknown. */
export const getRoleBySlug = (slug) => ROLES.find((r) => r.slug === String(slug || '').toLowerCase()) || null

export const getRole = (id) => ROLES.find((r) => r.id === id || r.slug === id) || null

/** 'some_unknown_role' -> 'Some Unknown Role' */
export function titleCaseSlug(slug) {
  return String(slug || '')
    .replace(/[_-]+/g, ' ')
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase())
}

/** Display name for a staff user: first permission slug, mapped to a known role, else title-cased. */
export function roleNameFor(user) {
  const slug = Array.isArray(user?.permissions) ? user.permissions[0] : user?.permissions
  if (!slug) return user?.role ? titleCaseSlug(user.role) : '—'
  return getRoleBySlug(slug)?.name || titleCaseSlug(slug)
}
