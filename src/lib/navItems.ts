import type { NavItem, NavSection, UserRole } from "@/types/dashboard.types";

/**
 * Admin navigation items for CineTube management portal
 */
export const adminNavSections: NavSection[] = [
  {
    title: "Overview",
    roles: ["ADMIN"],
    items: [
      {
        title: "Dashboard",
        href: "/admin/dashboard",
        icon: "LayoutDashboard",
        roles: ["ADMIN"],
      },
    ],
  },
  {
    title: "Media Catalog",
    roles: ["ADMIN"],
    items: [
      {
        title: "Media (Movies & Series)",
        href: "/admin/dashboard/media",
        icon: "Clapperboard",
        roles: ["ADMIN"],
      },
      {
        title: "Seasons",
        href: "/admin/dashboard/season",
        icon: "Layers",
        roles: ["ADMIN"],
      },
      {
        title: "Episodes",
        href: "/admin/dashboard/episode",
        icon: "PlaySquare",
        roles: ["ADMIN"],
      },
      {
        title: "Cast & Crew",
        href: "/admin/dashboard/person",
        icon: "UserRoundPlus",
        roles: ["ADMIN"],
      },
      {
        title: "Streaming Platforms",
        href: "/admin/dashboard/streamingPlatform",
        icon: "Tv",
        roles: ["ADMIN"],
      },
    ],
  },
  {
    title: "Payments",
    roles: ["ADMIN"],
    items: [
      {
        title: "Refund Requests",
        href: "/admin/dashboard/allrefundRequest",
        icon: "ReceiptText",
        roles: ["ADMIN"],
      },
    ],
  },
  {
    title: "Community & Feedback",
    roles: ["ADMIN"],
    items: [
      {
        title: "Approve  Reviews",
        href: "/admin/dashboard/approveReview",
        icon: "Star",
        roles: ["ADMIN"],
      },
      {
        title: "Approve Comments",
        href: "/admin/dashboard/approveComment",
        icon: "MessageSquare",
        roles: ["ADMIN"],
      },
      {
        title: "Review Tags",
        href: "/admin/dashboard/createTags",
        icon: "Tags",
        roles: ["ADMIN"],
      },
    ],
  },
];

/**
 * Regular user navigation items for CineTube subscriber dashboard
 */
export const userNavSections: NavSection[] = [
  {
    title: "My Activity",
    roles: ["USER"],
    items: [
      {
        title: "Dashboard",
        href: "/user/dashboard",
        icon: "LayoutDashboard",
        roles: ["USER"],
      },
      {
        title: "My Watchlist",
        href: "/user/dashboard/watchList",
        icon: "BookmarkCheck",
        roles: ["USER"],
      },
      {
        title: "My Subscriptions",
        href: "/user/dashboard/subscriptions",
        icon: "CreditCard",
        roles: ["USER"],
      },
      {
        title: "My Purchases",
        href: "/user/dashboard/myPurchase",
        icon: "ShoppingBag",
        roles: ["USER"],
      },
      {
        title: "My Reviews",
        href: "/user/dashboard/review",
        icon: "Star",
        roles: ["USER"],
      },
      {
        title: "My Comments",
        href: "/user/dashboard/comment",
        icon: "MessageSquare",
        roles: ["USER"],
      },
    ],
  },
];

/**
 * Common links displayed at the bottom of the dashboard sidebar
 */
export const commonNavItems: NavItem[] = [
  {
    title: "Explore CineTube",
    href: "/",
    icon: "Compass",
    external: false,
  },
];

/**
 * All dashboard sections grouped together
 */
export const allNavSections: NavSection[] = [
  ...adminNavSections,
  ...userNavSections,
];

const getSectionsForRole = (role: UserRole): NavSection[] => {
  const defaultDashboard =
    role === "ADMIN" ? "/admin/dashboard" : "/user/dashboard";
  const roleSections = role === "ADMIN" ? adminNavSections : userNavSections;
  const settingSection: NavSection = {
    title: "Setting",
    items: [
      {
        title: "Forget Password",
        href: "/forgetPassword",
        icon: "Settings",
      },
      {
        title: "Reset Password",
        href: "/resetPassword",
        icon: "Settings",
      },
      {
        title: "Notifications",
        href: "/notifications",
        icon: "Bell",
      },
    ],
  };

  return [
    {
      items: [
        {
          title: "Home",
          href: "/",
          icon: "Home",
        },
        {
          title: "Dashboard",
          href: defaultDashboard,
          icon: "LayoutDashboard",
          roles: [role],
        },
        {
          title: "My Profile",
          href: "/myProfile",
          icon: "User",
        },
      ],
    },
    ...roleSections
      .map((section) => ({
        ...section,
        items: section.items.filter((item) => item.title !== "Dashboard"),
      }))
      .filter((section) => section.items.length > 0),
    settingSection,
  ];
};

/**
 * Flat list of all admin navigation items
 */
export const adminNavItems: NavItem[] = getSectionsForRole("ADMIN").flatMap(
  (section) => section.items,
);

/**
 * Flat list of all user navigation items
 */
export const userNavItems: NavItem[] = getSectionsForRole("USER").flatMap(
  (section) => section.items,
);

/**
 * Helper function to retrieve navigation sections filtered by role
 *
 * @param role - "ADMIN" | "USER" | undefined
 * @returns Array of NavSection corresponding to the given role
 */
export function getNavSectionsByRole(role?: string): NavSection[] {
  const normalizedRole = role?.toUpperCase() as UserRole | undefined;

  if (normalizedRole === "ADMIN") {
    return getSectionsForRole("ADMIN");
  }

  return getSectionsForRole("USER");
}

/**
 * Helper function to retrieve a flat list of navigation items filtered by role
 *
 * @param role - "ADMIN" | "USER" | undefined
 * @returns Array of NavItem corresponding to the given role
 */
export function getNavItemsByRole(role?: string): NavItem[] {
  const normalizedRole = role?.toUpperCase() as UserRole | undefined;

  if (normalizedRole === "ADMIN") {
    return adminNavItems;
  }

  if (normalizedRole === "USER") {
    return userNavItems;
  }

  return userNavItems;
}
