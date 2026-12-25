import { useState, useEffect, useMemo, useReducer, useCallback, useRef } from "react";
import {
  useLoaderData,
  useActionData,
  useSubmit,
  useNavigation,
} from "react-router";
import {
  Page,
  Card,
  BlockStack,
  InlineStack,
  InlineGrid,
  Text,
  TextField,
  Select,
  Checkbox,
  RangeSlider,
  Collapsible,
  Banner,
  Divider,
  Box,
  Badge,
  Button,
  ButtonGroup,
} from "@shopify/polaris";
import { authenticate } from "../shopify.server";

// =====================================================================
// MegaCraft Menu — Studio v2
// Scope: read_products | Storage: app.metafields (mega_craft.config_v1)
// Network: zero external requests | Block target: section
// =====================================================================

const MAX_MENUS = 5;
const MAX_ITEMS = 10;
const MAX_BLOCKS = 6;
const MAX_TABS = 6;
const MAX_GROUPS = 8;
const MAX_LINKS = 12;
const MAX_CHILDREN = 8;
const MAX_MASONRY = 6;
const MAX_BYTES = 60000;

const ITEM_TYPE_OPTIONS = [
  { label: "Mega Menu (Multi-column)", value: "mega" },
  { label: "Tabbed Mega Menu", value: "tabbed" },
  { label: "Tree Menu (Collapsible)", value: "tree" },
  { label: "Classic Dropdown (3-level)", value: "dropdown" },
  { label: "Direct Link", value: "link" },
];

const ITEM_TYPE_META = {
  mega: { label: "Mega", tone: "info" },
  tabbed: { label: "Tabbed", tone: "success" },
  tree: { label: "Tree", tone: "attention" },
  dropdown: { label: "Dropdown", tone: undefined },
  link: { label: "Link", tone: undefined },
};

const BLOCK_TYPE_OPTIONS = [
  { label: "Link Column", value: "links", short: "Links" },
  { label: "Featured Product Card", value: "product", short: "Product" },
  { label: "Promo Banner (Hover Swap)", value: "banner", short: "Banner" },
  { label: "Masonry Image Grid", value: "masonry", short: "Gallery" },
  { label: "Store Search Bar", value: "search", short: "Search" },
  { label: "Contact Form (Native)", value: "contact", short: "Contact" },
];

const ICON_OPTIONS = [
  { label: "None", value: "" },
  { label: "Grid", value: "grid" },
  { label: "Sparkle", value: "sparkle" },
  { label: "Tag", value: "tag" },
  { label: "Bag", value: "bag" },
  { label: "Truck", value: "truck" },
  { label: "Shield", value: "shield" },
  { label: "Star", value: "star" },
  { label: "Heart", value: "heart" },
  { label: "Gift", value: "gift" },
  { label: "Compass", value: "compass" },
  { label: "Search", value: "search" },
  { label: "Mail", value: "mail" },
];

const VALID_ICON_SET = new Set(ICON_OPTIONS.map((o) => o.value));
const VALID_ITEM_TYPES = new Set(ITEM_TYPE_OPTIONS.map((o) => o.value));
const VALID_BLOCK_TYPES = new Set(BLOCK_TYPE_OPTIONS.map((o) => o.value));

const COLOR_THEMES = [
  {
    id: "obsidian_light",
    label: "Obsidian + Light Panel",
    colors: {
      barBg: "#000000",
      barText: "#ffffff",
      panelBg: "#ffffff",
      panelText: "#0f172a",
      mutedText: "#64748b",
      accentBg: "#0f172a",
      accentText: "#ffffff",
      borderColor: "#e2e8f0",
    },
  },
  {
    id: "obsidian_dark",
    label: "Obsidian Dark",
    colors: {
      barBg: "#000000",
      barText: "#f8fafc",
      panelBg: "#111113",
      panelText: "#f8fafc",
      mutedText: "#a1a1aa",
      accentBg: "#ffffff",
      accentText: "#09090b",
      borderColor: "#27272a",
    },
  },
  {
    id: "clean_light",
    label: "Clean Light",
    colors: {
      barBg: "#ffffff",
      barText: "#0f172a",
      panelBg: "#ffffff",
      panelText: "#0f172a",
      mutedText: "#64748b",
      accentBg: "#0f172a",
      accentText: "#ffffff",
      borderColor: "#e2e8f0",
    },
  },
  {
    id: "midnight",
    label: "Midnight Slate",
    colors: {
      barBg: "#0f172a",
      barText: "#f8fafc",
      panelBg: "#1e293b",
      panelText: "#f8fafc",
      mutedText: "#94a3b8",
      accentBg: "#38bdf8",
      accentText: "#0f172a",
      borderColor: "#334155",
    },
  },
  {
    id: "warm_sand",
    label: "Warm Sand",
    colors: {
      barBg: "#faf6f0",
      barText: "#292524",
      panelBg: "#ffffff",
      panelText: "#292524",
      mutedText: "#78716c",
      accentBg: "#92400e",
      accentText: "#ffffff",
      borderColor: "#e7dfd3",
    },
  },
  {
    id: "slate_blue",
    label: "Cobalt Accent",
    colors: {
      barBg: "#f8fafc",
      barText: "#0f172a",
      panelBg: "#ffffff",
      panelText: "#0f172a",
      mutedText: "#475569",
      accentBg: "#1d4ed8",
      accentText: "#ffffff",
      borderColor: "#cbd5e1",
    },
  },
  {
    id: "forest",
    label: "Botanical",
    colors: {
      barBg: "#f2f7f4",
      barText: "#12291c",
      panelBg: "#ffffff",
      panelText: "#12291c",
      mutedText: "#4b6355",
      accentBg: "#166534",
      accentText: "#ffffff",
      borderColor: "#d1e0d7",
    },
  },
  {
    id: "rose_soft",
    label: "Rose Editorial",
    colors: {
      barBg: "#fff7f8",
      barText: "#3b151e",
      panelBg: "#ffffff",
      panelText: "#3b151e",
      mutedText: "#7f4f5a",
      accentBg: "#be123c",
      accentText: "#ffffff",
      borderColor: "#f3d4dc",
    },
  },
];

const DEFAULT_STYLE = {
  barBg: "#000000",
  barText: "#ffffff",
  panelBg: "#ffffff",
  panelText: "#0f172a",
  mutedText: "#64748b",
  accentBg: "#0f172a",
  accentText: "#ffffff",
  borderColor: "#e2e8f0",
  fontFamily: "inherit",
  fontSize: 14,
  fontWeight: 600,
  uppercase: false,
  align: "center",
  trigger: "hover",
  animation: "fade",
  sticky: false,
  panelZ: 35,
  radius: 10,
  maxWidth: 1280,
  barHeight: 48,
  itemGap: 28,
  showTopBorder: false,
  // Studio v2 optional extensions (backward-compatible with v1 JSON)
  innerPadX: 24,
  panelGap: 0,
  indicatorStyle: "underline", // underline | pill | dot | none
  panelShadow: "soft", // soft | crisp | none
  mobileBreakpoint: 900, // 768 | 900 | 1024
};

const STUDIO_CSS = `
.mc-s-workspace {
  display: grid;
  grid-template-columns: 300px minmax(0, 1fr);
  gap: 16px;
  align-items: start;
}
.mc-s-appearance-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
  gap: 16px;
  align-items: start;
}
.mc-s-settings-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr);
  gap: 16px;
  align-items: start;
}
@media (max-width: 980px) {
  .mc-s-workspace,
  .mc-s-appearance-grid,
  .mc-s-settings-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
.mc-s-slot-pill {
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 6px 12px;
  border-radius: 999px;
  border: 1px solid #d4d4d8;
  background: #ffffff;
  color: #18181b;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: border-color 0.14s ease, background 0.14s ease, box-shadow 0.14s ease;
}
.mc-s-slot-pill:hover {
  border-color: #71717a;
}
.mc-s-slot-pill-active {
  border-color: #09090b;
  background: #09090b;
  color: #ffffff;
  font-weight: 600;
  box-shadow: 0 2px 6px rgba(9, 9, 11, 0.14);
}
.mc-s-slot-dot {
  width: 7px;
  height: 7px;
  border-radius: 999px;
  background: #10b981;
  flex-shrink: 0;
}
.mc-s-mode-bar {
  display: inline-flex;
  gap: 4px;
  padding: 4px;
  border-radius: 10px;
  background: #f1f5f9;
  border: 1px solid #e2e8f0;
}
.mc-s-mode-btn {
  appearance: none;
  border: none;
  background: transparent;
  color: #475569;
  font-size: 13px;
  font-weight: 600;
  padding: 7px 14px;
  border-radius: 7px;
  cursor: pointer;
  transition: background 0.14s ease, color 0.14s ease, box-shadow 0.14s ease;
}
.mc-s-mode-btn:hover {
  color: #0f172a;
}
.mc-s-mode-btn-active {
  background: #ffffff;
  color: #0f172a;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.12);
}
.mc-s-meter-track {
  width: 110px;
  height: 6px;
  border-radius: 999px;
  background: #e2e8f0;
  overflow: hidden;
  flex-shrink: 0;
}
.mc-s-meter-fill {
  height: 100%;
  border-radius: 999px;
  transition: width 0.2s ease, background 0.2s ease;
}
.mc-s-tree-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 10px;
  border-radius: 9px;
  border: 1px solid #e2e8f0;
  background: #ffffff;
  cursor: pointer;
  transition: border-color 0.14s ease, background 0.14s ease;
}
.mc-s-tree-row:hover {
  border-color: #94a3b8;
  background: #f8fafc;
}
.mc-s-tree-row-selected {
  border-color: #0f172a;
  background: #f1f5f9;
  box-shadow: inset 3px 0 0 #0f172a;
}
.mc-s-tree-row-dragover {
  border-top: 2px solid #2563eb;
}
.mc-s-icon-btn {
  appearance: none;
  border: 1px solid transparent;
  background: transparent;
  color: #64748b;
  width: 24px;
  height: 24px;
  border-radius: 6px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
}
.mc-s-icon-btn:hover {
  background: #e2e8f0;
  color: #0f172a;
}
.mc-s-icon-btn:disabled {
  opacity: 0.35;
  cursor: default;
}
.mc-s-palette-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}
.mc-s-palette-card {
  appearance: none;
  width: 100%;
  text-align: left;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  overflow: hidden;
  background: #ffffff;
  cursor: pointer;
  padding: 0;
  transition: border-color 0.14s ease, transform 0.14s ease, box-shadow 0.14s ease;
}
.mc-s-palette-card:hover {
  border-color: #64748b;
  transform: translateY(-1px);
  box-shadow: 0 4px 10px rgba(15, 23, 42, 0.08);
}
.mc-s-palette-card-active {
  border-color: #0f172a;
  box-shadow: 0 0 0 1px #0f172a;
}
.mc-s-stage-shell {
  border: 1px solid #d4d4d8;
  border-radius: 12px;
  overflow: hidden;
  background: #f8fafc;
}
.mc-s-stage-chrome {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  background: #f1f5f9;
  border-bottom: 1px solid #e2e8f0;
  font-size: 12px;
  color: #64748b;
}
.mc-s-chrome-dots {
  display: inline-flex;
  gap: 5px;
}
.mc-s-chrome-dots span {
  width: 9px;
  height: 9px;
  border-radius: 999px;
  background: #cbd5e1;
}
.mc-s-chrome-url {
  flex: 1;
  max-width: 340px;
  padding: 3px 10px;
  border-radius: 6px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  color: #475569;
  font-size: 11px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.mc-s-block-card {
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  background: #ffffff;
  overflow: hidden;
}
.mc-s-block-card-dragover {
  border-top: 2px solid #2563eb;
}
.mc-s-block-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 10px 12px;
  background: #f8fafc;
  cursor: pointer;
}
.mc-s-link-row {
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(0, 1.3fr) 104px 76px auto;
  gap: 8px;
  align-items: center;
}
.mc-s-link-row-3 {
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(0, 1.3fr) auto;
  gap: 8px;
  align-items: center;
}
.mc-s-link-row-4 {
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(0, 1.3fr) 96px auto;
  gap: 8px;
  align-items: center;
}
@media (max-width: 720px) {
  .mc-s-link-row,
  .mc-s-link-row-3,
  .mc-s-link-row-4 {
    grid-template-columns: minmax(0, 1fr);
  }
}
@media (prefers-reduced-motion: reduce) {
  .mc-s-slot-pill,
  .mc-s-mode-btn,
  .mc-s-meter-fill,
  .mc-s-tree-row,
  .mc-s-palette-card {
    transition: none;
  }
}
`;

// =====================================================================
// Pure immutable helpers
// =====================================================================

const uid = (prefix = "i") =>
  `${prefix}_${Math.random().toString(36).slice(2, 7)}${Date.now().toString(36).slice(-3)}`;

const deepClone = (obj) => JSON.parse(JSON.stringify(obj));

function arrayMove(list, from, to) {
  if (from === to || from < 0 || to < 0 || from >= list.length || to >= list.length) {
    return list;
  }
  const next = list.slice();
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return next;
}

function patchById(list, id, updater) {
  return list.map((row) =>
    row.id === id ? (typeof updater === "function" ? updater(row) : { ...row, ...updater }) : row
  );
}

function removeById(list, id) {
  return list.filter((row) => row.id !== id);
}

function cloneWithNewId(obj, prefix, labelSuffix = " Copy", labelMax = 36) {
  const copy = deepClone(obj);
  copy.id = uid(prefix);
  if (typeof copy.label === "string" && labelSuffix) {
    copy.label = `${copy.label.slice(0, Math.max(1, labelMax - labelSuffix.length))}${labelSuffix}`;
  }
  return copy;
}

function createLink(label = "Shop All", url = "/collections/all", badge = "", icon = "") {
  return { id: uid("l"), label, url, badge, icon, children: [] };
}

function createBlock(type = "links") {
  const base = { id: uid("b"), type, title: "" };
  switch (type) {
    case "links":
      return {
        ...base,
        title: "Featured Links",
        links: [
          createLink("All Products", "/collections/all", "NEW", "sparkle"),
          createLink("Best Sellers", "/collections/all", "", "star"),
          createLink("Search Catalog", "/search", "", "search"),
        ],
      };
    case "product":
      return {
        ...base,
        title: "Editor's Pick",
        handle: "",
        productTitle: "Featured Product",
        price: "$49.00",
        url: "/collections/all",
        imageUrl: "",
        badge: "PICK",
        cta: "View product",
      };
    case "banner":
      return {
        ...base,
        title: "Seasonal Edit",
        subtitle: "Curated essentials ready to ship",
        cta: "Explore",
        url: "/collections/all",
        imageUrl: "",
        hoverImageUrl: "",
        tone: "dark",
      };
    case "masonry":
      return {
        ...base,
        title: "Lookbook",
        items: [
          { id: uid("m"), caption: "New Arrivals", url: "/collections/all", imageUrl: "" },
          { id: uid("m"), caption: "Daily Essentials", url: "/collections/all", imageUrl: "" },
          { id: uid("m"), caption: "Gift Ideas", url: "/collections/all", imageUrl: "" },
          { id: uid("m"), caption: "Studio Picks", url: "/collections/all", imageUrl: "" },
        ],
      };
    case "search":
      return {
        ...base,
        title: "Quick Search",
        placeholder: "Search products, collections...",
      };
    default:
      return {
        ...base,
        type: "contact",
        title: "Ask Our Team",
        note: "Send us a quick note about sizing, stock, or orders.",
        submitLabel: "Send message",
      };
  }
}

function createTab(label = "Category") {
  return {
    id: uid("t"),
    label,
    url: "/collections/all",
    links: [
      createLink("Browse All", "/collections/all"),
      createLink("Search Items", "/search"),
    ],
    bannerTitle: label,
    bannerSubtitle: "Highlights & customer favorites",
    bannerUrl: "/collections/all",
    bannerImage: "",
    bannerHover: "",
    bannerCta: "Shop now",
  };
}

function createTreeGroup(label = "Group") {
  return {
    id: uid("g"),
    label,
    url: "/collections/all",
    links: [
      createLink("View All", "/collections/all"),
      createLink("Featured", "/collections/all"),
    ],
  };
}

function createMenuItem(type = "mega", label = "Shop") {
  const item = {
    id: uid("it"),
    label,
    url: "/collections/all",
    type,
    enabled: true,
    icon: "",
    badge: "",
    openInNewTab: false,
    columns: 3,
    links: [],
    blocks: [],
    tabs: [],
    groups: [],
  };
  if (type === "mega") {
    item.blocks = [createBlock("links"), createBlock("product"), createBlock("banner")];
  } else if (type === "tabbed") {
    item.tabs = [createTab("New Arrivals"), createTab("Collections"), createTab("Gifts")];
  } else if (type === "tree") {
    item.groups = [createTreeGroup("By Category"), createTreeGroup("By Style")];
  } else if (type === "dropdown") {
    const first = createLink("All Products", "/collections/all", "", "grid");
    first.children = [
      { id: uid("c"), label: "Shop All", url: "/collections/all" },
      { id: uid("c"), label: "Search", url: "/search" },
    ];
    item.links = [first, createLink("New Releases", "/collections/all", "NEW", "sparkle")];
  }
  return item;
}

function buildPresetMenu(presetId, id = "menu_1", name = "Default Menu") {
  if (presetId === "fashion") {
    return {
      id,
      name,
      markets: "",
      locales: "",
      style: {
        ...DEFAULT_STYLE,
        ...COLOR_THEMES.find((c) => c.id === "warm_sand").colors,
        radius: 4,
        uppercase: true,
        fontSize: 13,
        barHeight: 46,
        itemGap: 36,
        indicatorStyle: "underline",
      },
      items: [
        {
          id: "f_new", label: "New In", url: "/collections/all", type: "mega", enabled: true,
          icon: "sparkle", badge: "NEW", openInNewTab: false, columns: 3,
          links: [], tabs: [], groups: [],
          blocks: [
            {
              id: "fb_1", type: "links", title: "Highlights",
              links: [
                { id: "fl1", label: "Shop All", url: "/collections/all", badge: "", icon: "bag", children: [] },
                { id: "fl2", label: "Trending Now", url: "/collections/all", badge: "HOT", icon: "star", children: [] },
                { id: "fl3", label: "Search Catalog", url: "/search", badge: "", icon: "search", children: [] },
              ],
            },
            {
              id: "fb_2", type: "masonry", title: "Lookbook",
              items: [
                { id: "fm1", caption: "Outerwear", url: "/collections/all", imageUrl: "" },
                { id: "fm2", caption: "Knitwear", url: "/collections/all", imageUrl: "" },
                { id: "fm3", caption: "Accessories", url: "/collections/all", imageUrl: "" },
                { id: "fm4", caption: "Weekend Edit", url: "/collections/all", imageUrl: "" },
              ],
            },
            {
              id: "fb_3", type: "banner", title: "Seasonal Capsule",
              subtitle: "Soft textures & relaxed tailoring", cta: "Discover",
              url: "/collections/all", imageUrl: "", hoverImageUrl: "", tone: "dark",
            },
          ],
        },
        {
          id: "f_cat", label: "Categories", url: "/collections/all", type: "tabbed", enabled: true,
          icon: "", badge: "", openInNewTab: false, columns: 3,
          links: [], blocks: [], groups: [],
          tabs: [
            {
              id: "ft1", label: "Women", url: "/collections/all",
              links: [
                { id: "ftl1", label: "Tops & Shirts", url: "/collections/all", badge: "", icon: "", children: [] },
                { id: "ftl2", label: "Dresses", url: "/collections/all", badge: "", icon: "", children: [] },
              ],
              bannerTitle: "Women's Edit", bannerSubtitle: "Timeless silhouettes",
              bannerUrl: "/collections/all", bannerImage: "", bannerHover: "", bannerCta: "Shop Women",
            },
            {
              id: "ft2", label: "Men", url: "/collections/all",
              links: [
                { id: "ftl3", label: "Jackets", url: "/collections/all", badge: "", icon: "", children: [] },
                { id: "ftl4", label: "Everyday Tees", url: "/collections/all", badge: "", icon: "", children: [] },
              ],
              bannerTitle: "Men's Edit", bannerSubtitle: "Built for daily wear",
              bannerUrl: "/collections/all", bannerImage: "", bannerHover: "", bannerCta: "Shop Men",
            },
          ],
        },
        {
          id: "f_help", label: "Support", url: "/search", type: "dropdown", enabled: true,
          icon: "mail", badge: "", openInNewTab: false, columns: 1,
          blocks: [], tabs: [], groups: [],
          links: [
            { id: "fh1", label: "Search Store", url: "/search", badge: "", icon: "search", children: [] },
            { id: "fh2", label: "Browse All", url: "/collections/all", badge: "", icon: "grid", children: [] },
          ],
        },
      ],
    };
  }

  if (presetId === "home") {
    return {
      id,
      name,
      markets: "",
      locales: "",
      style: {
        ...DEFAULT_STYLE,
        ...COLOR_THEMES.find((c) => c.id === "forest").colors,
        radius: 14,
        barHeight: 52,
        itemGap: 32,
        indicatorStyle: "dot",
      },
      items: [
        {
          id: "h_rooms", label: "Rooms", url: "/collections/all", type: "tree", enabled: true,
          icon: "compass", badge: "", openInNewTab: false, columns: 2,
          links: [], blocks: [], tabs: [],
          groups: [
            {
              id: "hg1", label: "Living Space", url: "/collections/all",
              links: [
                { id: "hl1", label: "Shop All", url: "/collections/all", badge: "", icon: "", children: [] },
                { id: "hl2", label: "Lighting", url: "/collections/all", badge: "", icon: "", children: [] },
              ],
            },
            {
              id: "hg2", label: "Kitchen & Dining", url: "/collections/all",
              links: [
                { id: "hl3", label: "Tableware", url: "/collections/all", badge: "NEW", icon: "", children: [] },
                { id: "hl4", label: "Search Items", url: "/search", badge: "", icon: "", children: [] },
              ],
            },
          ],
        },
        {
          id: "h_feat", label: "Featured", url: "/collections/all", type: "mega", enabled: true,
          icon: "star", badge: "", openInNewTab: false, columns: 3,
          links: [], tabs: [], groups: [],
          blocks: [
            {
              id: "hb1", type: "links", title: "By Material",
              links: [
                { id: "hm1", label: "Wood & Ceramic", url: "/collections/all", badge: "", icon: "", children: [] },
                { id: "hm2", label: "Linen & Cotton", url: "/collections/all", badge: "", icon: "", children: [] },
              ],
            },
            { id: "hb2", type: "search", title: "Find an Item", placeholder: "Search lamps, rugs, mugs..." },
            { id: "hb3", type: "contact", title: "Design Help", note: "Ask about dimensions or lead times.", submitLabel: "Send note" },
          ],
        },
        {
          id: "h_all", label: "Shop All", url: "/collections/all", type: "link", enabled: true,
          icon: "", badge: "", openInNewTab: false, columns: 1,
          links: [], blocks: [], tabs: [], groups: [],
        },
      ],
    };
  }

  if (presetId === "tech") {
    return {
      id,
      name,
      markets: "",
      locales: "",
      style: {
        ...DEFAULT_STYLE,
        ...COLOR_THEMES.find((c) => c.id === "obsidian_dark").colors,
        radius: 8,
        barHeight: 50,
        itemGap: 28,
        indicatorStyle: "pill",
        panelShadow: "crisp",
      },
      items: [
        {
          id: "t_gear", label: "Hardware", url: "/collections/all", type: "mega", enabled: true,
          icon: "grid", badge: "", openInNewTab: false, columns: 3,
          links: [], tabs: [], groups: [],
          blocks: [
            {
              id: "tb_links", type: "links", title: "Lineup",
              links: [
                { id: "tl1", label: "All Gear", url: "/collections/all", badge: "", icon: "grid", children: [] },
                { id: "tl2", label: "New Releases", url: "/collections/all", badge: "NEW", icon: "sparkle", children: [] },
                { id: "tl3", label: "Bundles", url: "/collections/all", badge: "SAVE", icon: "tag", children: [] },
              ],
            },
            {
              id: "tb_prod", type: "product", title: "Flagship Pick", handle: "",
              productTitle: "Select a featured product", price: "",
              url: "/collections/all", imageUrl: "", badge: "PRO", cta: "View specs",
            },
            {
              id: "tb_banner", type: "banner", title: "Desk Setup Kit",
              subtitle: "Precision tools engineered for daily flow.",
              cta: "Explore kit", url: "/collections/all", imageUrl: "", hoverImageUrl: "", tone: "dark",
            },
          ],
        },
        {
          id: "t_acc", label: "Accessories", url: "/collections/all", type: "tabbed", enabled: true,
          icon: "bag", badge: "", openInNewTab: false, columns: 3,
          links: [], blocks: [], groups: [],
          tabs: [
            {
              id: "tt1", label: "Power & Cables", url: "/collections/all",
              links: [
                { id: "ttl1", label: "Chargers", url: "/collections/all", badge: "", icon: "", children: [] },
                { id: "ttl2", label: "Adapters", url: "/collections/all", badge: "", icon: "", children: [] },
              ],
              bannerTitle: "Fast Charge", bannerSubtitle: "Reliable power anywhere",
              bannerUrl: "/collections/all", bannerImage: "", bannerHover: "", bannerCta: "Shop power",
            },
            {
              id: "tt2", label: "Carrying Cases", url: "/collections/all",
              links: [
                { id: "ttl3", label: "Sleeves", url: "/collections/all", badge: "NEW", icon: "", children: [] },
                { id: "ttl4", label: "Travel Pouches", url: "/collections/all", badge: "", icon: "", children: [] },
              ],
              bannerTitle: "Travel Ready", bannerSubtitle: "Slim weather-resistant storage",
              bannerUrl: "/collections/all", bannerImage: "", bannerHover: "", bannerCta: "Browse cases",
            },
          ],
        },
        {
          id: "t_sup", label: "Support", url: "/search", type: "mega", enabled: true,
          icon: "shield", badge: "", openInNewTab: false, columns: 2,
          links: [], tabs: [], groups: [],
          blocks: [
            { id: "ts_search", type: "search", title: "Search Manuals & Parts", placeholder: "Search SKU or model..." },
            { id: "ts_contact", type: "contact", title: "Ask Support", note: "Compatibility or shipping questions?", submitLabel: "Send request" },
          ],
        },
      ],
    };
  }

  // Default: general store (Obsidian bar + Clean Light panel)
  return {
    id,
    name,
    markets: "",
    locales: "",
    style: { ...DEFAULT_STYLE },
    items: [
      {
        id: "g_shop", label: "Shop", url: "/collections/all", type: "mega", enabled: true,
        icon: "grid", badge: "", openInNewTab: false, columns: 3,
        links: [], tabs: [], groups: [],
        blocks: [
          {
            id: "gb_links", type: "links", title: "Popular",
            links: [
              { id: "gl1", label: "All Products", url: "/collections/all", badge: "", icon: "bag", children: [] },
              { id: "gl2", label: "New Arrivals", url: "/collections/all", badge: "NEW", icon: "sparkle", children: [] },
              { id: "gl3", label: "Value Picks", url: "/collections/all", badge: "SAVE", icon: "tag", children: [] },
              { id: "gl4", label: "Search Catalog", url: "/search", badge: "", icon: "search", children: [] },
            ],
          },
          {
            id: "gb_prod", type: "product", title: "Featured Item", handle: "",
            productTitle: "Select a store product in the inspector", price: "",
            url: "/collections/all", imageUrl: "", badge: "PICK", cta: "Shop item",
          },
          {
            id: "gb_banner", type: "banner", title: "Seasonal Collection",
            subtitle: "Add an image URL & hover image to promote top sellers.",
            cta: "Browse now", url: "/collections/all", imageUrl: "", hoverImageUrl: "", tone: "dark",
          },
        ],
      },
      {
        id: "g_cat", label: "Categories", url: "/collections/all", type: "tabbed", enabled: true,
        icon: "", badge: "", openInNewTab: false, columns: 3,
        links: [], blocks: [], groups: [],
        tabs: [
          {
            id: "gt1", label: "Best Sellers", url: "/collections/all",
            links: [
              { id: "gtl1", label: "Shop All", url: "/collections/all", badge: "HOT", icon: "star", children: [] },
              { id: "gtl2", label: "Search Store", url: "/search", badge: "", icon: "search", children: [] },
            ],
            bannerTitle: "Customer Favorites", bannerSubtitle: "Most-loved picks from our catalog",
            bannerUrl: "/collections/all", bannerImage: "", bannerHover: "", bannerCta: "Explore",
          },
          {
            id: "gt2", label: "Gift Ideas", url: "/collections/all",
            links: [
              { id: "gtl3", label: "Everyday Gifts", url: "/collections/all", badge: "", icon: "gift", children: [] },
              { id: "gtl4", label: "All Collections", url: "/collections/all", badge: "", icon: "grid", children: [] },
            ],
            bannerTitle: "Gift Ready", bannerSubtitle: "Easy picks for every occasion",
            bannerUrl: "/collections/all", bannerImage: "", bannerHover: "", bannerCta: "View gifts",
          },
        ],
      },
      {
        id: "g_dir", label: "Directory", url: "/collections/all", type: "tree", enabled: true,
        icon: "", badge: "", openInNewTab: false, columns: 2,
        links: [], blocks: [], tabs: [],
        groups: [
          {
            id: "gg1", label: "Catalog", url: "/collections/all",
            links: [
              { id: "ggl1", label: "All Products", url: "/collections/all", badge: "", icon: "", children: [] },
              { id: "ggl2", label: "Search", url: "/search", badge: "", icon: "", children: [] },
            ],
          },
          {
            id: "gg2", label: "Shopping", url: "/collections/all",
            links: [
              { id: "ggl3", label: "Featured", url: "/collections/all", badge: "", icon: "", children: [] },
              { id: "ggl4", label: "Latest", url: "/collections/all", badge: "NEW", icon: "", children: [] },
            ],
          },
        ],
      },
      {
        id: "g_more", label: "More", url: "/search", type: "dropdown", enabled: true,
        icon: "", badge: "", openInNewTab: false, columns: 1,
        blocks: [], tabs: [], groups: [],
        links: [
          { id: "gm1", label: "Quick Search", url: "/search", badge: "", icon: "search", children: [] },
          {
            id: "gm2", label: "Browse Catalog", url: "/collections/all", badge: "", icon: "grid",
            children: [
              { id: "gmc1", label: "All Items", url: "/collections/all" },
              { id: "gmc2", label: "Find by Keyword", url: "/search" },
            ],
          },
        ],
      },
      {
        id: "g_help", label: "Contact", url: "/search", type: "mega", enabled: true,
        icon: "mail", badge: "", openInNewTab: false, columns: 2,
        links: [], tabs: [], groups: [],
        blocks: [
          { id: "gh_search", type: "search", title: "Find Something Fast", placeholder: "Search our store..." },
          { id: "gh_form", type: "contact", title: "Send a Message", note: "Questions about an item or order? Drop us a line.", submitLabel: "Send" },
        ],
      },
      {
        id: "g_all", label: "All Products", url: "/collections/all", type: "link", enabled: true,
        icon: "", badge: "", openInNewTab: false, columns: 1,
        links: [], blocks: [], tabs: [], groups: [],
      },
    ],
  };
}

const DEFAULT_PAYLOAD = {
  version: 1,
  defaultMenuId: "menu_1",
  menus: [buildPresetMenu("general", "menu_1", "Default Menu")],
};

// =====================================================================
// Sanitization & validation engine (backward-compatible with v1 JSON)
// =====================================================================

function expandHex(hex) {
  if (typeof hex !== "string") return "#000000";
  const v = hex.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(v)) return v;
  if (/^#[0-9a-fA-F]{3}$/.test(v)) return `#${v[1]}${v[1]}${v[2]}${v[2]}${v[3]}${v[3]}`;
  return "#000000";
}

function sanitizeColor(value, fallback) {
  if (typeof value === "string" && /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(value.trim())) {
    return expandHex(value.trim());
  }
  return fallback;
}

function sanitizeUrl(value, fallback = "") {
  if (typeof value !== "string") return fallback;
  const v = value.trim();
  if (!v) return "";
  if (
    v.startsWith("/") ||
    v.startsWith("#") ||
    v.startsWith("https://") ||
    v.startsWith("http://") ||
    v.startsWith("mailto:") ||
    v.startsWith("tel:")
  ) {
    return v.slice(0, 300);
  }
  return fallback;
}

function sanitizeImageUrl(value) {
  if (typeof value !== "string") return "";
  const v = value.trim();
  if (!v || v.length > 400) return "";
  if (v.startsWith("https://") || v.startsWith("http://") || v.startsWith("//") || v.startsWith("/")) {
    return v;
  }
  return "";
}

function sanitizeId(value, fallback) {
  if (typeof value === "string" && /^[a-zA-Z0-9_-]{1,32}$/.test(value.trim())) {
    return value.trim();
  }
  return fallback;
}

function sanitizeCsvTokens(value) {
  if (typeof value !== "string") return "";
  return value
    .toLowerCase()
    .split(",")
    .map((s) => s.trim().replace(/[^a-z0-9_-]/g, ""))
    .filter(Boolean)
    .slice(0, 12)
    .join(",");
}

function clampInt(value, min, max, fallback, treatZeroAsFallback = false) {
  if (value === "" || value === null || value === undefined) return fallback;
  const n = parseInt(value, 10);
  if (Number.isNaN(n)) return fallback;
  if (treatZeroAsFallback && n === 0) return fallback;
  return Math.max(min, Math.min(max, n));
}

function sanitizeLink(raw, idx) {
  return {
    id: sanitizeId(raw?.id, `l_${idx}`),
    label: String(raw?.label ?? "Link").slice(0, 48),
    url: sanitizeUrl(raw?.url, "/collections/all"),
    badge: String(raw?.badge ?? "").slice(0, 10).toUpperCase(),
    icon: VALID_ICON_SET.has(raw?.icon) ? raw.icon : "",
    children: Array.isArray(raw?.children)
      ? raw.children.slice(0, MAX_CHILDREN).map((c, ci) => ({
          id: sanitizeId(c?.id, `c_${idx}_${ci}`),
          label: String(c?.label ?? "Sub-link").slice(0, 48),
          url: sanitizeUrl(c?.url, "/collections/all"),
        }))
      : [],
  };
}

function sanitizeContentBlock(raw, idx) {
  const type = VALID_BLOCK_TYPES.has(raw?.type) ? raw.type : "links";
  const base = {
    id: sanitizeId(raw?.id, `b_${idx}`),
    type,
    title: String(raw?.title ?? "").slice(0, 60),
  };
  switch (type) {
    case "links":
      return {
        ...base,
        links: Array.isArray(raw?.links)
          ? raw.links.slice(0, MAX_LINKS).map((l, li) => sanitizeLink(l, li))
          : [],
      };
    case "product":
      return {
        ...base,
        handle: String(raw?.handle ?? "").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 100),
        productTitle: String(raw?.productTitle ?? "Featured Product").slice(0, 80),
        price: String(raw?.price ?? "").slice(0, 28),
        url: sanitizeUrl(raw?.url, "/collections/all"),
        imageUrl: sanitizeImageUrl(raw?.imageUrl),
        badge: String(raw?.badge ?? "").slice(0, 10).toUpperCase(),
        cta: String(raw?.cta ?? "View product").slice(0, 28),
      };
    case "banner":
      return {
        ...base,
        subtitle: String(raw?.subtitle ?? "").slice(0, 120),
        cta: String(raw?.cta ?? "Explore").slice(0, 28),
        url: sanitizeUrl(raw?.url, "/collections/all"),
        imageUrl: sanitizeImageUrl(raw?.imageUrl),
        hoverImageUrl: sanitizeImageUrl(raw?.hoverImageUrl),
        tone: raw?.tone === "light" ? "light" : "dark",
      };
    case "masonry":
      return {
        ...base,
        items: Array.isArray(raw?.items)
          ? raw.items.slice(0, MAX_MASONRY).map((m, mi) => ({
              id: sanitizeId(m?.id, `m_${idx}_${mi}`),
              caption: String(m?.caption ?? "").slice(0, 48),
              url: sanitizeUrl(m?.url, "/collections/all"),
              imageUrl: sanitizeImageUrl(m?.imageUrl),
            }))
          : [],
      };
    case "search":
      return {
        ...base,
        placeholder: String(raw?.placeholder ?? "Search products...").slice(0, 64),
      };
    default:
      return {
        ...base,
        note: String(raw?.note ?? "").slice(0, 140),
        submitLabel: String(raw?.submitLabel ?? "Send message").slice(0, 30),
      };
  }
}

function sanitizeMenuItem(raw, mIdx, iIdx) {
  return {
    id: sanitizeId(raw?.id, `it_${mIdx}_${iIdx}`),
    label: String(raw?.label ?? "Menu Item").slice(0, 36),
    url: sanitizeUrl(raw?.url, "/collections/all"),
    type: VALID_ITEM_TYPES.has(raw?.type) ? raw.type : "link",
    enabled: raw?.enabled !== false,
    icon: VALID_ICON_SET.has(raw?.icon) ? raw.icon : "",
    badge: String(raw?.badge ?? "").slice(0, 10).toUpperCase(),
    openInNewTab: raw?.openInNewTab === true,
    columns: clampInt(raw?.columns, 1, 4, 3, true),
    links: Array.isArray(raw?.links)
      ? raw.links.slice(0, MAX_LINKS).map((l, li) => sanitizeLink(l, li))
      : [],
    blocks: Array.isArray(raw?.blocks)
      ? raw.blocks.slice(0, MAX_BLOCKS).map((b, bi) => sanitizeContentBlock(b, bi))
      : [],
    tabs: Array.isArray(raw?.tabs)
      ? raw.tabs.slice(0, MAX_TABS).map((t, ti) => ({
          id: sanitizeId(t?.id, `t_${iIdx}_${ti}`),
          label: String(t?.label ?? "Tab").slice(0, 36),
          url: sanitizeUrl(t?.url, "/collections/all"),
          links: Array.isArray(t?.links)
            ? t.links.slice(0, 10).map((l, li) => sanitizeLink(l, li))
            : [],
          bannerTitle: String(t?.bannerTitle ?? "").slice(0, 60),
          bannerSubtitle: String(t?.bannerSubtitle ?? "").slice(0, 100),
          bannerUrl: sanitizeUrl(t?.bannerUrl, "/collections/all"),
          bannerImage: sanitizeImageUrl(t?.bannerImage),
          bannerHover: sanitizeImageUrl(t?.bannerHover),
          bannerCta: String(t?.bannerCta ?? "Shop").slice(0, 24),
        }))
      : [],
    groups: Array.isArray(raw?.groups)
      ? raw.groups.slice(0, MAX_GROUPS).map((g, gi) => ({
          id: sanitizeId(g?.id, `g_${iIdx}_${gi}`),
          label: String(g?.label ?? "Group").slice(0, 42),
          url: sanitizeUrl(g?.url, "/collections/all"),
          links: Array.isArray(g?.links)
            ? g.links.slice(0, 10).map((l, li) => sanitizeLink(l, li))
            : [],
        }))
      : [],
  };
}

function sanitizeStyle(rawStyle) {
  const st = rawStyle || {};
  const maxWNum =
    st.maxWidth === "" || st.maxWidth === null || st.maxWidth === undefined
      ? NaN
      : Number(st.maxWidth);
  return {
    barBg: sanitizeColor(st.barBg, DEFAULT_STYLE.barBg),
    barText: sanitizeColor(st.barText, DEFAULT_STYLE.barText),
    panelBg: sanitizeColor(st.panelBg, DEFAULT_STYLE.panelBg),
    panelText: sanitizeColor(st.panelText, DEFAULT_STYLE.panelText),
    mutedText: sanitizeColor(st.mutedText, DEFAULT_STYLE.mutedText),
    accentBg: sanitizeColor(st.accentBg, DEFAULT_STYLE.accentBg),
    accentText: sanitizeColor(st.accentText, DEFAULT_STYLE.accentText),
    borderColor: sanitizeColor(st.borderColor, DEFAULT_STYLE.borderColor),
    fontFamily: ["inherit", "sans", "serif", "mono"].includes(st.fontFamily)
      ? st.fontFamily
      : DEFAULT_STYLE.fontFamily,
    fontSize: clampInt(st.fontSize, 12, 18, DEFAULT_STYLE.fontSize, true),
    fontWeight: [500, 600, 700].includes(Number(st.fontWeight))
      ? Number(st.fontWeight)
      : DEFAULT_STYLE.fontWeight,
    uppercase: st.uppercase === true,
    align: ["left", "center", "space-between"].includes(st.align)
      ? st.align
      : DEFAULT_STYLE.align,
    trigger: st.trigger === "click" ? "click" : "hover",
    animation: ["none", "fade", "slide"].includes(st.animation)
      ? st.animation
      : DEFAULT_STYLE.animation,
    sticky: st.sticky === true,
    panelZ: clampInt(st.panelZ, 5, 200, DEFAULT_STYLE.panelZ, true),
    radius: clampInt(st.radius, 0, 20, DEFAULT_STYLE.radius, false),
    maxWidth: [1200, 1280, 1440, 0].includes(maxWNum) ? maxWNum : DEFAULT_STYLE.maxWidth,
    barHeight: clampInt(st.barHeight, 36, 96, DEFAULT_STYLE.barHeight, true),
    itemGap: clampInt(st.itemGap, 12, 80, DEFAULT_STYLE.itemGap, true),
    showTopBorder: st.showTopBorder === true,
    innerPadX: clampInt(st.innerPadX, 12, 64, DEFAULT_STYLE.innerPadX, true),
    panelGap: clampInt(st.panelGap, 0, 16, DEFAULT_STYLE.panelGap, false),
    indicatorStyle: ["underline", "pill", "dot", "none"].includes(st.indicatorStyle)
      ? st.indicatorStyle
      : DEFAULT_STYLE.indicatorStyle,
    panelShadow: ["soft", "crisp", "none"].includes(st.panelShadow)
      ? st.panelShadow
      : DEFAULT_STYLE.panelShadow,
    mobileBreakpoint: [768, 900, 1024].includes(Number(st.mobileBreakpoint))
      ? Number(st.mobileBreakpoint)
      : DEFAULT_STYLE.mobileBreakpoint,
  };
}

function sanitizeConfig(raw) {
  const sourceMenus =
    Array.isArray(raw?.menus) && raw.menus.length > 0
      ? raw.menus.slice(0, MAX_MENUS)
      : DEFAULT_PAYLOAD.menus;
  const seen = new Set();
  const menus = sourceMenus.map((m, idx) => {
    let id = sanitizeId(m?.id, `menu_${idx + 1}`);
    let suffix = 2;
    while (seen.has(id)) {
      id = `${id}_${suffix++}`.slice(0, 32);
    }
    seen.add(id);
    const items = Array.isArray(m?.items)
      ? m.items.slice(0, MAX_ITEMS).map((it, ii) => sanitizeMenuItem(it, idx, ii))
      : [];
    return {
      id,
      name: String(m?.name ?? `Menu ${idx + 1}`).trim().slice(0, 36) || `Menu ${idx + 1}`,
      markets: sanitizeCsvTokens(m?.markets),
      locales: sanitizeCsvTokens(m?.locales),
      style: sanitizeStyle(m?.style),
      items,
    };
  });
  const defaultMenuId = menus.some((m) => m.id === raw?.defaultMenuId)
    ? raw.defaultMenuId
    : menus[0].id;
  return { version: 1, defaultMenuId, menus };
}

function formatPrice(amount, currencyCode) {
  const num = Number(amount);
  if (Number.isNaN(num)) return amount ? `${amount}` : "";
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currencyCode || "USD",
    }).format(num);
  } catch {
    return `${currencyCode || ""} ${num.toFixed(2)}`.trim();
  }
}

function resolveFontStack(key) {
  if (key === "sans") return "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
  if (key === "serif") return "Georgia, Cambria, 'Times New Roman', serif";
  if (key === "mono") return "ui-monospace, SFMono-Regular, Menlo, monospace";
  return "inherit";
}

function resolveShadowCss(key) {
  if (key === "crisp") return "0 4px 12px rgba(15, 23, 42, 0.14), 0 0 0 1px rgba(15, 23, 42, 0.04)";
  if (key === "none") return "none";
  return "0 18px 40px rgba(15, 23, 42, 0.14)";
}

// =====================================================================
// Server Loader & Action (React Router + Shopify Admin GraphQL)
// =====================================================================

export const loader = async ({ request }) => {
  const { admin } = await authenticate.admin(request);

  const metaRes = await admin.graphql(`#graphql
    query LoadMegaCraftConfig {
      currentAppInstallation {
        id
        metafield(namespace: "mega_craft", key: "config_v1") {
          value
        }
      }
      shop {
        name
        myshopifyDomain
      }
    }
  `);
  const metaJson = await metaRes.json();
  const installation = metaJson?.data?.currentAppInstallation;

  let stored = null;
  if (installation?.metafield?.value) {
    try {
      stored = JSON.parse(installation.metafield.value);
    } catch {
      stored = null;
    }
  }

  let products = [];
  let collections = [];
  try {
    const catRes = await admin.graphql(`#graphql
      query LoadMegaCraftCatalog {
        products(first: 50) {
          nodes {
            id
            title
            handle
            featuredMedia {
              preview {
                image {
                  url
                }
              }
            }
            priceRangeV2 {
              minVariantPrice {
                amount
                currencyCode
              }
            }
          }
        }
        collections(first: 50) {
          nodes {
            id
            title
            handle
          }
        }
      }
    `);
    const catJson = await catRes.json();
    products = (catJson?.data?.products?.nodes || []).map((p) => ({
      title: p.title,
      handle: p.handle,
      imageUrl: p.featuredMedia?.preview?.image?.url || "",
      price: formatPrice(
        p.priceRangeV2?.minVariantPrice?.amount,
        p.priceRangeV2?.minVariantPrice?.currencyCode
      ),
    }));
    collections = (catJson?.data?.collections?.nodes || []).map((c) => ({
      title: c.title,
      handle: c.handle,
    }));
  } catch (err) {
    console.error("MegaCraft catalog load skipped:", err);
  }

  return {
    ownerId: installation?.id || "",
    shopName: metaJson?.data?.shop?.name || "Your Store",
    shopDomain: metaJson?.data?.shop?.myshopifyDomain || "your-store.myshopify.com",
    data: stored ? sanitizeConfig(stored) : DEFAULT_PAYLOAD,
    catalog: { products, collections },
  };
};

export const action = async ({ request }) => {
  const { admin } = await authenticate.admin(request);
  const formData = await request.formData();
  const ownerId = String(formData.get("ownerId") || "");
  const rawJson = String(formData.get("payload") || "{}");

  if (!ownerId) {
    return { saved: false, message: "Missing app installation identifier." };
  }

  let parsed;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { saved: false, message: "Invalid JSON payload." };
  }

  const clean = sanitizeConfig(parsed);
  const serialized = JSON.stringify(clean);
  if (serialized.length > MAX_BYTES) {
    return {
      saved: false,
      message: `Configuration is too large (${(serialized.length / 1024).toFixed(1)} KB). Keep it under 60 KB by removing unused items or menus.`,
    };
  }

  try {
    const res = await admin.graphql(
      `#graphql
      mutation SaveMegaCraftConfig($metafields: [MetafieldsSetInput!]!) {
        metafieldsSet(metafields: $metafields) {
          metafields {
            id
          }
          userErrors {
            field
            message
          }
        }
      }`,
      {
        variables: {
          metafields: [
            {
              ownerId,
              namespace: "mega_craft",
              key: "config_v1",
              type: "json",
              value: serialized,
            },
          ],
        },
      }
    );

    const out = await res.json();
    const errs = out?.data?.metafieldsSet?.userErrors || [];
    if (errs.length > 0) {
      return { saved: false, message: errs[0].message };
    }
    return {
      saved: true,
      message: "Published! Refresh your storefront to view the updated navigation.",
      savedPayload: clean,
    };
  } catch (err) {
    console.error("MegaCraft save failed:", err);
    return { saved: false, message: "Could not save settings right now. Please try again." };
  }
};

// =====================================================================
// State reducer (centralized, clean transitions)
// =====================================================================

function updateActiveMenu(state, menuIndex, updater) {
  return {
    ...state,
    menus: state.menus.map((m, idx) =>
      idx === menuIndex ? (typeof updater === "function" ? updater(m) : { ...m, ...updater }) : m
    ),
  };
}

function menuReducer(state, action) {
  switch (action.type) {
    case "REPLACE_ALL":
      return action.payload;
    case "SET_DEFAULT_SLOT":
      return { ...state, defaultMenuId: action.menuId };
    case "ADD_SLOT": {
      if (state.menus.length >= MAX_MENUS) return state;
      const newMenu = buildPresetMenu(
        action.presetId || "general",
        uid("menu"),
        `Menu ${state.menus.length + 1}`
      );
      return { ...state, menus: [...state.menus, newMenu] };
    }
    case "DUPLICATE_SLOT": {
      if (state.menus.length >= MAX_MENUS) return state;
      const src = state.menus[action.menuIndex];
      if (!src) return state;
      const copy = deepClone(src);
      copy.id = uid("menu");
      copy.name = `${src.name.slice(0, 28)} Copy`;
      return { ...state, menus: [...state.menus, copy] };
    }
    case "DELETE_SLOT": {
      if (state.menus.length <= 1) return state;
      const removed = state.menus[action.menuIndex];
      const remaining = state.menus.filter((_, i) => i !== action.menuIndex);
      const nextDefault =
        removed && state.defaultMenuId === removed.id ? remaining[0].id : state.defaultMenuId;
      return { ...state, defaultMenuId: nextDefault, menus: remaining };
    }
    case "LOAD_PRESET":
      return updateActiveMenu(state, action.menuIndex, (m) => ({
        ...buildPresetMenu(action.presetId, m.id, m.name),
        markets: m.markets,
        locales: m.locales,
      }));
    case "PATCH_MENU":
      return updateActiveMenu(state, action.menuIndex, action.patch);
    case "PATCH_STYLE":
      return updateActiveMenu(state, action.menuIndex, (m) => ({
        ...m,
        style: { ...m.style, ...action.patch },
      }));
    case "ADD_ITEM":
      return updateActiveMenu(state, action.menuIndex, (m) =>
        m.items.length >= MAX_ITEMS ? m : { ...m, items: [...m.items, action.item] }
      );
    case "UPDATE_ITEM":
      return updateActiveMenu(state, action.menuIndex, (m) => ({
        ...m,
        items: patchById(m.items, action.itemId, action.updater),
      }));
    case "DUPLICATE_ITEM":
      return updateActiveMenu(state, action.menuIndex, (m) =>
        m.items.length >= MAX_ITEMS ? m : { ...m, items: [...m.items, action.copy] }
      );
    case "DELETE_ITEM":
      return updateActiveMenu(state, action.menuIndex, (m) =>
        m.items.length <= 1 ? m : { ...m, items: removeById(m.items, action.itemId) }
      );
    case "REORDER_ITEMS":
      return updateActiveMenu(state, action.menuIndex, (m) => ({
        ...m,
        items: arrayMove(m.items, action.from, action.to),
      }));
    case "REFRESH_SNAPSHOTS": {
      const byHandle = new Map(action.products.map((p) => [p.handle, p]));
      return updateActiveMenu(state, action.menuIndex, (m) => ({
        ...m,
        items: m.items.map((it) => ({
          ...it,
          blocks: it.blocks.map((b) => {
            if (b.type === "product" && b.handle && byHandle.has(b.handle)) {
              const p = byHandle.get(b.handle);
              return {
                ...b,
                productTitle: p.title.slice(0, 80),
                price: p.price,
                imageUrl: p.imageUrl,
                url: `/products/${p.handle}`,
              };
            }
            return b;
          }),
        })),
      }));
    }
    default:
      return state;
  }
}

// =====================================================================
// Shared UI primitives (inline SVGs — zero external dependencies)
// =====================================================================

function SvgIcon({ name, size = 15, style }) {
  if (!name) return null;
  const paths = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>,
    sparkle: <><path d="M12 3l1.9 5.3L19 10l-5.1 1.7L12 17l-1.9-5.3L5 10l5.1-1.7L12 3z" /><path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16z" /></>,
    tag: <><path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z" /><circle cx="7.5" cy="7.5" r="1.2" /></>,
    bag: <><path d="M6 8h12l1 12H5L6 8z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></>,
    truck: <><rect x="1" y="5" width="14" height="11" rx="1" /><path d="M15 9h4l3 3v4h-7V9z" /><circle cx="6" cy="18" r="2" /><circle cx="18" cy="18" r="2" /></>,
    shield: <><path d="M12 2l8 4v6c0 5-3.4 9.4-8 10-4.6-.6-8-5-8-10V6l8-4z" /><path d="M9 12l2 2 4-4" /></>,
    star: <polygon points="12 2 15.1 8.3 22 9.3 17 14.1 18.2 21 12 17.7 5.8 21 7 14.1 2 9.3 8.9 8.3 12 2" />,
    heart: <path d="M20.4 5.6a5 5 0 0 0-7.1 0L12 6.9l-1.3-1.3a5 5 0 1 0-7.1 7.1L12 21l8.4-8.3a5 5 0 0 0 0-7.1z" />,
    gift: <><rect x="3" y="8" width="18" height="4" rx="1" /><rect x="5" y="12" width="14" height="9" rx="1" /><path d="M12 8v13M12 8H9a2.5 2.5 0 1 1 0-5c2 0 3 5 3 5zM12 8h3a2.5 2.5 0 1 0 0-5c-2 0-3 5-3 5z" /></>,
    compass: <><circle cx="12" cy="12" r="9" /><polygon points="16 8 14 14 8 16 10 10 16 8" /></>,
    search: <><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></>,
    mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></>,
    user: <><circle cx="12" cy="8" r="4" /><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" /></>,
    eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>,
    eyeOff: <><path d="M17.9 17.9A10.1 10.1 0 0 1 12 19c-6.5 0-10-7-10-7a18.2 18.2 0 0 1 4.2-5.1M9.9 5.1A9.8 9.8 0 0 1 12 5c6.5 0 10 7 10 7a18.2 18.2 0 0 1-3.1 4.1" /><path d="M3 3l18 18" /></>,
    chevron: <path d="M6 9l6 6 6-6" />,
  };
  if (!paths[name]) return null;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={name === "chevron" ? "2.2" : "1.85"}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ flexShrink: 0, ...style }}
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

function ColorChipInput({ label, value, onChange }) {
  return (
    <TextField
      label={label}
      value={value}
      onChange={onChange}
      autoComplete="off"
      prefix={
        <input
          type="color"
          aria-label={`Pick ${label}`}
          value={expandHex(value)}
          onChange={(e) => onChange(e.target.value)}
          style={{
            width: "18px",
            height: "18px",
            padding: 0,
            border: "1px solid rgba(15,23,42,0.22)",
            borderRadius: "4px",
            cursor: "pointer",
            background: "transparent",
          }}
        />
      }
    />
  );
}

function StorageMeter({ bytes }) {
  const pct = Math.min(100, Math.round((bytes / MAX_BYTES) * 100));
  const color = pct >= 85 ? "#dc2626" : pct >= 65 ? "#d97706" : "#10b981";
  return (
    <InlineStack gap="200" blockAlign="center" wrap={false}>
      <div className="mc-s-meter-track" title={`${pct}% of 60 KB metafield budget`}>
        <div className="mc-s-meter-fill" style={{ width: `${pct}%`, background: color }} />
      </div>
      <Text as="span" variant="bodySm" tone="subdued">
        {(bytes / 1024).toFixed(1)} / 60 KB
      </Text>
    </InlineStack>
  );
}

// =====================================================================
// Full-width interactive storefront preview stage
// =====================================================================

function PreviewBannerCard({ b, st, keyId, hoverId, setHoverId, compact = false }) {
  const isHovered = hoverId === keyId && Boolean(b.hoverImageUrl);
  const src = isHovered ? b.hoverImageUrl : b.imageUrl;
  const darkTone = b.tone !== "light";
  const hasImg = Boolean(src);
  return (
    <div
      onMouseEnter={() => setHoverId(keyId)}
      onMouseLeave={() => setHoverId(null)}
      style={{
        position: "relative",
        borderRadius: `${Math.min(14, st.radius)}px`,
        overflow: "hidden",
        minHeight: compact ? "116px" : "164px",
        padding: compact ? "12px" : "16px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "flex-end",
        border: `1px solid ${st.borderColor}`,
        background: hasImg
          ? "#0f172a"
          : darkTone
          ? `linear-gradient(135deg, ${st.accentBg} 0%, #1e293b 100%)`
          : "linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)",
        color: hasImg || darkTone ? "#ffffff" : "#0f172a",
      }}
    >
      {hasImg && (
        <>
          <img
            src={src}
            alt={b.title || "Promo"}
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
          />
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "linear-gradient(to top, rgba(0,0,0,0.68), rgba(0,0,0,0.1))",
            }}
          />
        </>
      )}
      <div style={{ position: "relative", zIndex: 1 }}>
        <div style={{ fontWeight: 700, fontSize: compact ? "13px" : "15px" }}>
          {b.title || "Promo Banner"}
        </div>
        {b.subtitle && (
          <div style={{ fontSize: "12px", opacity: 0.9, marginTop: "3px" }}>{b.subtitle}</div>
        )}
        {b.cta && (
          <span
            style={{
              display: "inline-block",
              marginTop: "9px",
              padding: "4px 10px",
              borderRadius: "999px",
              fontSize: "11px",
              fontWeight: 700,
              background: hasImg || darkTone ? "#ffffff" : "#0f172a",
              color: hasImg || darkTone ? "#0f172a" : "#ffffff",
            }}
          >
            {b.cta}
          </span>
        )}
      </div>
    </div>
  );
}

function StorefrontStagePreview({
  menu,
  shopName,
  shopDomain,
  selectedItemId,
  onSelectItem,
  viewport,
  onViewportChange,
  showSampleHeader,
  onToggleSampleHeader,
  collapsed,
  onToggleCollapsed,
  panelOpen,
  onTogglePanelOpen,
}) {
  const st = menu.style;
  const visibleItems = (menu.items || []).filter((it) => it.enabled !== false);
  const activeItem =
    visibleItems.find((it) => it.id === selectedItemId) ||
    visibleItems.find((it) => it.type !== "link") ||
    null;

  const [tabIdx, setTabIdx] = useState(0);
  const [openTreeMap, setOpenTreeMap] = useState({});
  const [hoverBannerId, setHoverBannerId] = useState(null);

  useEffect(() => {
    setTabIdx(0);
  }, [activeItem?.id]);

  const badgeChip = (label) =>
    label ? (
      <span
        style={{
          fontSize: "9px",
          fontWeight: 700,
          padding: "1px 6px",
          borderRadius: "999px",
          background: st.accentBg,
          color: st.accentText,
          letterSpacing: "0.04em",
          lineHeight: 1.4,
          textTransform: "uppercase",
        }}
      >
        {label}
      </span>
    ) : null;

  const stageWidth =
    viewport === "mobile" ? "375px" : viewport === "tablet" ? "768px" : "100%";

  const innerStyle = {
    maxWidth: st.maxWidth === 0 ? "none" : `${st.maxWidth}px`,
    margin: "0 auto",
    padding: `0 ${st.innerPadX || 24}px`,
  };

  const getItemIndicatorStyle = (isOpen) => {
    if (st.indicatorStyle === "pill") {
      return {
        alignSelf: "center",
        padding: "7px 12px",
        borderRadius: "999px",
        background: isOpen ? "rgba(128,128,128,0.2)" : "transparent",
        borderBottom: "none",
      };
    }
    if (st.indicatorStyle === "dot") {
      return {
        alignSelf: "center",
        padding: "8px 4px",
        position: "relative",
        borderBottom: "none",
      };
    }
    if (st.indicatorStyle === "none") {
      return {
        padding: "10px 4px",
        borderBottom: "none",
        opacity: isOpen ? 1 : 0.9,
      };
    }
    return {
      padding: "10px 4px",
      borderBottom: isOpen ? `2px solid ${st.accentBg}` : "2px solid transparent",
    };
  };

  const isCompactPanel = activeItem && (activeItem.type === "dropdown" || activeItem.type === "tree");

  return (
    <Card padding="300">
      <BlockStack gap="300">
        <InlineStack align="space-between" blockAlign="center" wrap>
          <InlineStack gap="200" blockAlign="center" wrap>
            <Text as="h2" variant="headingSm">Live Storefront Preview</Text>
            <Badge tone="info">
              {viewport === "desktop" ? "Desktop" : viewport === "tablet" ? "768px" : "375px"}
            </Badge>
            {activeItem && activeItem.type !== "link" && !collapsed && (
              <Button size="slim" variant="plain" onClick={onTogglePanelOpen}>
                {panelOpen ? "Collapse panel" : "Expand panel"}
              </Button>
            )}
          </InlineStack>
          <InlineStack gap="200" blockAlign="center" wrap>
            <Button
              size="slim"
              pressed={showSampleHeader}
              onClick={onToggleSampleHeader}
            >
              Sample Header
            </Button>
            <ButtonGroup variant="segmented">
              <Button size="slim" pressed={viewport === "desktop"} onClick={() => onViewportChange("desktop")}>
                Desktop
              </Button>
              <Button size="slim" pressed={viewport === "tablet"} onClick={() => onViewportChange("tablet")}>
                Tablet
              </Button>
              <Button size="slim" pressed={viewport === "mobile"} onClick={() => onViewportChange("mobile")}>
                Mobile
              </Button>
            </ButtonGroup>
            <Button size="slim" variant="plain" onClick={onToggleCollapsed}>
              {collapsed ? "Show" : "Hide"}
            </Button>
          </InlineStack>
        </InlineStack>

        <Collapsible open={!collapsed} id="mc-stage-collapsible">
          <div className="mc-s-stage-shell">
            <div className="mc-s-stage-chrome">
              <div className="mc-s-chrome-dots"><span /><span /><span /></div>
              <div className="mc-s-chrome-url">https://{shopDomain}</div>
              <Text as="span" variant="bodySm" tone="subdued">
                Bar {st.barHeight}px · Gap {st.itemGap}px
              </Text>
            </div>

            <div
              style={{
                background: "#e2e8f0",
                padding: viewport === "desktop" ? "0" : "16px",
                display: "flex",
                justifyContent: "center",
              }}
            >
              <div
                style={{
                  width: stageWidth,
                  maxWidth: "100%",
                  background: "#f8fafc",
                  minHeight: viewport === "mobile" ? "260px" : panelOpen && activeItem?.type !== "link" ? "300px" : "130px",
                  fontFamily: resolveFontStack(st.fontFamily),
                  boxShadow: viewport === "desktop" ? "none" : "0 12px 30px rgba(15,23,42,0.16)",
                  borderRadius: viewport === "desktop" ? "0" : "10px",
                  overflow: "hidden",
                }}
              >
                {/* Simulated Native Theme Header */}
                {showSampleHeader && (
                  <div
                    style={{
                      background: "#000000",
                      color: "#ffffff",
                      height: "56px",
                      padding: "0 24px",
                      display: "grid",
                      gridTemplateColumns: "1fr auto 1fr",
                      alignItems: "center",
                    }}
                  >
                    <span style={{ fontSize: "11px", opacity: 0.5 }}>Theme Header</span>
                    <strong style={{ fontSize: "15px", letterSpacing: "0.02em" }}>{shopName}</strong>
                    <div style={{ display: "flex", justifyContent: "flex-end", gap: "14px", opacity: 0.92 }}>
                      <SvgIcon name="search" size={16} />
                      <SvgIcon name="user" size={16} />
                      <SvgIcon name="bag" size={16} />
                    </div>
                  </div>
                )}

                {/* Mobile View */}
                {viewport === "mobile" ? (
                  <div>
                    <div
                      style={{
                        background: st.barBg,
                        color: st.barText,
                        borderBottom: `1px solid ${st.borderColor}`,
                        padding: "10px 14px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                      }}
                    >
                      <span
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "7px",
                          padding: "6px 10px",
                          borderRadius: "7px",
                          border: `1px solid ${st.borderColor}`,
                          fontSize: "13px",
                          fontWeight: 600,
                        }}
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                          <path d="M4 7h16M4 12h16M4 17h16" />
                        </svg>
                        Menu
                      </span>
                      <span style={{ fontSize: "11px", opacity: 0.7 }}>Drawer Preview</span>
                    </div>
                    <div style={{ background: st.panelBg, color: st.panelText, padding: "8px 14px 16px" }}>
                      {visibleItems.map((it) => {
                        const expanded = activeItem?.id === it.id && it.type !== "link";
                        return (
                          <div key={it.id} style={{ borderBottom: `1px solid ${st.borderColor}`, padding: "9px 0" }}>
                            <div
                              onClick={() => onSelectItem(it.id)}
                              style={{ display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer", fontWeight: 600, fontSize: "14px" }}
                            >
                              <span style={{ display: "inline-flex", alignItems: "center", gap: "7px" }}>
                                <SvgIcon name={it.icon} size={14} />
                                <span>{it.label}</span>
                                {badgeChip(it.badge)}
                              </span>
                              {it.type !== "link" && <span style={{ color: st.mutedText }}>{expanded ? "−" : "+"}</span>}
                            </div>
                            {expanded && (
                              <div style={{ marginTop: "8px", paddingLeft: "12px", display: "flex", flexDirection: "column", gap: "6px", fontSize: "12px", color: st.mutedText }}>
                                {it.type === "dropdown" && it.links.map((l) => <div key={l.id}>{l.label}</div>)}
                                {it.type === "mega" && it.blocks.map((b) => <div key={b.id}><strong style={{ color: st.panelText }}>{b.title || b.type}</strong></div>)}
                                {it.type === "tabbed" && it.tabs.map((t) => <div key={t.id}>{t.label}</div>)}
                                {it.type === "tree" && it.groups.map((g) => <div key={g.id}>▸ {g.label}</div>)}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  /* Desktop & Tablet View */
                  <div>
                    <div
                      style={{
                        background: st.barBg,
                        color: st.barText,
                        borderTop: st.showTopBorder ? `1px solid ${st.borderColor}` : "none",
                        borderBottom: `1px solid ${st.borderColor}`,
                      }}
                    >
                      <div style={innerStyle}>
                        <div
                          style={{
                            minHeight: `${st.barHeight || 48}px`,
                            display: "flex",
                            flexWrap: "wrap",
                            alignItems: "stretch",
                            justifyContent: st.align,
                            gap: `0 ${viewport === "tablet" ? Math.min(28, st.itemGap || 24) : st.itemGap || 24}px`,
                          }}
                        >
                          {visibleItems.map((it) => {
                            const isOpen = panelOpen && activeItem?.id === it.id && it.type !== "link";
                            return (
                              <button
                                key={it.id}
                                type="button"
                                onClick={() => {
                                  onSelectItem(it.id);
                                  if (!panelOpen) onTogglePanelOpen();
                                }}
                                style={{
                                  background: "transparent",
                                  border: "none",
                                  cursor: "pointer",
                                  color: st.barText,
                                  fontFamily: "inherit",
                                  fontSize: `${st.fontSize}px`,
                                  fontWeight: st.fontWeight,
                                  textTransform: st.uppercase ? "uppercase" : "none",
                                  letterSpacing: st.uppercase ? "0.05em" : "0",
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: "6px",
                                  whiteSpace: "nowrap",
                                  ...getItemIndicatorStyle(isOpen),
                                }}
                              >
                                <SvgIcon name={it.icon} size={14} />
                                <span>{it.label}</span>
                                {badgeChip(it.badge)}
                                {it.type !== "link" && (
                                  <SvgIcon
                                    name="chevron"
                                    size={12}
                                    style={{
                                      opacity: 0.78,
                                      transform: isOpen ? "rotate(180deg)" : "none",
                                      transition: "transform 0.16s ease",
                                    }}
                                  />
                                )}
                                {st.indicatorStyle === "dot" && isOpen && (
                                  <span
                                    style={{
                                      position: "absolute",
                                      bottom: "2px",
                                      left: "50%",
                                      transform: "translateX(-50%)",
                                      width: "4px",
                                      height: "4px",
                                      borderRadius: "999px",
                                      background: st.accentBg,
                                    }}
                                  />
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {/* Panel area */}
                    <div
                      style={{
                        ...innerStyle,
                        paddingTop: `${st.panelGap || 0}px`,
                        paddingBottom: "20px",
                      }}
                    >
                      {panelOpen && activeItem && activeItem.type !== "link" ? (
                        <div
                          style={{
                            maxWidth: isCompactPanel ? "320px" : "100%",
                            margin: isCompactPanel && st.align === "center" ? "0 auto" : "0",
                            background: st.panelBg,
                            color: st.panelText,
                            border: `1px solid ${st.borderColor}`,
                            borderRadius: `${st.radius}px`,
                            padding: "20px",
                            boxShadow: resolveShadowCss(st.panelShadow),
                          }}
                        >
                          {activeItem.type === "dropdown" && (
                            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                              {activeItem.links.map((l) => (
                                <div key={l.id}>
                                  <div style={{ display: "flex", alignItems: "center", gap: "7px", fontSize: "13px", fontWeight: 600 }}>
                                    <SvgIcon name={l.icon} size={13} />
                                    <span>{l.label}</span>
                                    {badgeChip(l.badge)}
                                  </div>
                                  {l.children?.length > 0 && (
                                    <div style={{ paddingLeft: "14px", marginTop: "4px", borderLeft: `1px solid ${st.borderColor}`, marginLeft: "6px", display: "flex", flexDirection: "column", gap: "3px", fontSize: "12px", color: st.mutedText }}>
                                      {l.children.map((c) => <span key={c.id}>{c.label}</span>)}
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}

                          {activeItem.type === "mega" && (
                            <div
                              style={{
                                display: "grid",
                                gridTemplateColumns: `repeat(${Math.min(4, Math.max(1, activeItem.columns))}, minmax(0, 1fr))`,
                                gap: "18px",
                                alignItems: "start",
                              }}
                            >
                              {activeItem.blocks.map((b) => (
                                <div key={b.id} style={{ minWidth: 0 }}>
                                  {b.title && (
                                    <div style={{ fontSize: "11px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: st.mutedText, marginBottom: "8px" }}>
                                      {b.title}
                                    </div>
                                  )}
                                  {b.type === "links" && (
                                    <div style={{ display: "flex", flexDirection: "column", gap: "7px" }}>
                                      {(b.links || []).map((l) => (
                                        <div key={l.id} style={{ display: "inline-flex", alignItems: "center", gap: "7px", fontSize: "13px" }}>
                                          <SvgIcon name={l.icon} size={13} />
                                          <span>{l.label}</span>
                                          {badgeChip(l.badge)}
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                  {b.type === "product" && (
                                    <div style={{ border: `1px solid ${st.borderColor}`, borderRadius: `${Math.min(12, st.radius)}px`, overflow: "hidden", background: st.panelBg }}>
                                      <div style={{ aspectRatio: "4 / 3", background: "rgba(15,23,42,0.06)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "11px", color: st.mutedText, position: "relative", overflow: "hidden" }}>
                                        {b.imageUrl ? (
                                          <img src={b.imageUrl} alt={b.productTitle} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                                        ) : (
                                          <span>Select product</span>
                                        )}
                                        {b.badge && <span style={{ position: "absolute", top: "8px", left: "8px" }}>{badgeChip(b.badge)}</span>}
                                      </div>
                                      <div style={{ padding: "10px" }}>
                                        <div style={{ fontSize: "13px", fontWeight: 700 }}>{b.productTitle}</div>
                                        {b.price && <div style={{ fontSize: "12px", color: st.mutedText, marginTop: "2px" }}>{b.price}</div>}
                                        {b.cta && <div style={{ fontSize: "11px", fontWeight: 700, textDecoration: "underline", marginTop: "6px" }}>{b.cta} →</div>}
                                      </div>
                                    </div>
                                  )}
                                  {b.type === "banner" && (
                                    <PreviewBannerCard
                                      b={b}
                                      st={st}
                                      keyId={b.id}
                                      hoverId={hoverBannerId}
                                      setHoverId={setHoverBannerId}
                                    />
                                  )}
                                  {b.type === "masonry" && (
                                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "7px" }}>
                                      {(b.items || []).slice(0, 6).map((m, mi) => (
                                        <div key={m.id} style={{ position: "relative", height: mi % 2 === 0 ? "68px" : "56px", borderRadius: "8px", overflow: "hidden", background: "rgba(15,23,42,0.08)", display: "flex", alignItems: "flex-end", padding: "6px", fontSize: "11px", fontWeight: 600, color: m.imageUrl ? "#fff" : st.panelText }}>
                                          {m.imageUrl && (
                                            <img src={m.imageUrl} alt={m.caption} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
                                          )}
                                          <span style={{ position: "relative", zIndex: 1 }}>{m.caption}</span>
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                  {b.type === "search" && (
                                    <div style={{ display: "flex", gap: "6px" }}>
                                      <div style={{ flex: 1, border: `1px solid ${st.borderColor}`, borderRadius: "6px", padding: "7px 10px", fontSize: "12px", color: st.mutedText }}>
                                        {b.placeholder || "Search..."}
                                      </div>
                                      <div style={{ background: st.accentBg, color: st.accentText, borderRadius: "6px", padding: "7px 12px", fontSize: "12px", fontWeight: 700 }}>
                                        Go
                                      </div>
                                    </div>
                                  )}
                                  {b.type === "contact" && (
                                    <div style={{ display: "flex", flexDirection: "column", gap: "7px" }}>
                                      {b.note && <div style={{ fontSize: "12px", color: st.mutedText }}>{b.note}</div>}
                                      <div style={{ border: `1px solid ${st.borderColor}`, borderRadius: "6px", padding: "6px 9px", fontSize: "12px", color: st.mutedText }}>Your email</div>
                                      <div style={{ border: `1px solid ${st.borderColor}`, borderRadius: "6px", padding: "6px 9px", fontSize: "12px", color: st.mutedText, minHeight: "40px" }}>How can we help?</div>
                                      <div style={{ background: st.accentBg, color: st.accentText, borderRadius: "6px", padding: "7px 12px", fontSize: "12px", fontWeight: 700, textAlign: "center" }}>
                                        {b.submitLabel || "Send"}
                                      </div>
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}

                          {activeItem.type === "tabbed" && (
                            <div style={{ display: "grid", gridTemplateColumns: "200px minmax(0, 1fr)", gap: "18px" }}>
                              <div style={{ borderRight: `1px solid ${st.borderColor}`, paddingRight: "12px", display: "flex", flexDirection: "column", gap: "4px" }}>
                                {(activeItem.tabs || []).map((t, ti) => (
                                  <button
                                    key={t.id}
                                    type="button"
                                    onClick={() => setTabIdx(ti)}
                                    style={{
                                      textAlign: "left",
                                      padding: "8px 11px",
                                      borderRadius: "7px",
                                      border: "none",
                                      cursor: "pointer",
                                      fontSize: "13px",
                                      fontWeight: ti === tabIdx ? 700 : 500,
                                      background: ti === tabIdx ? st.accentBg : "transparent",
                                      color: ti === tabIdx ? st.accentText : st.panelText,
                                      display: "flex",
                                      justifyContent: "space-between",
                                    }}
                                  >
                                    <span>{t.label}</span>
                                    <span>›</span>
                                  </button>
                                ))}
                              </div>
                              {activeItem.tabs[tabIdx] && (
                                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", alignItems: "start" }}>
                                  <div style={{ display: "flex", flexDirection: "column", gap: "7px" }}>
                                    {(activeItem.tabs[tabIdx].links || []).map((l) => (
                                      <div key={l.id} style={{ display: "inline-flex", alignItems: "center", gap: "7px", fontSize: "13px" }}>
                                        <SvgIcon name={l.icon} size={13} />
                                        <span>{l.label}</span>
                                        {badgeChip(l.badge)}
                                      </div>
                                    ))}
                                  </div>
                                  <PreviewBannerCard
                                    b={{
                                      title: activeItem.tabs[tabIdx].bannerTitle,
                                      subtitle: activeItem.tabs[tabIdx].bannerSubtitle,
                                      cta: activeItem.tabs[tabIdx].bannerCta,
                                      imageUrl: activeItem.tabs[tabIdx].bannerImage,
                                      hoverImageUrl: activeItem.tabs[tabIdx].bannerHover,
                                      tone: "dark",
                                    }}
                                    st={st}
                                    keyId={activeItem.tabs[tabIdx].id}
                                    hoverId={hoverBannerId}
                                    setHoverId={setHoverBannerId}
                                    compact
                                  />
                                </div>
                              )}
                            </div>
                          )}

                          {activeItem.type === "tree" && (
                            <div style={{ display: "flex", flexDirection: "column", gap: "7px" }}>
                              {(activeItem.groups || []).map((g) => {
                                const open = openTreeMap[g.id] !== false;
                                return (
                                  <div key={g.id} style={{ border: `1px solid ${st.borderColor}`, borderRadius: "8px", padding: "8px 11px" }}>
                                    <button
                                      type="button"
                                      onClick={() => setOpenTreeMap((p) => ({ ...p, [g.id]: !open }))}
                                      style={{ width: "100%", background: "none", border: "none", cursor: "pointer", display: "flex", justifyContent: "space-between", fontSize: "13px", fontWeight: 700, color: st.panelText, padding: 0 }}
                                    >
                                      <span>{g.label}</span>
                                      <span>{open ? "−" : "+"}</span>
                                    </button>
                                    {open && (
                                      <div style={{ marginTop: "7px", paddingTop: "7px", borderTop: `1px solid ${st.borderColor}`, display: "flex", flexDirection: "column", gap: "5px", fontSize: "12px", color: st.mutedText }}>
                                        {(g.links || []).map((l) => <span key={l.id}>{l.label}</span>)}
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      ) : (
                        <div style={{ paddingTop: "24px", textAlign: "center", fontSize: "12px", color: "#64748b" }}>
                          Page content appears below navigation. Click any dropdown menu item above to inspect its panel.
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </Collapsible>
      </BlockStack>
    </Card>
  );
}

// =====================================================================
// Left Outline Rail (Structure mode)
// =====================================================================

function MenuOutlineRail({
  items,
  selectedItemId,
  onSelectItem,
  onToggleEnabled,
  onReorder,
  onAddItem,
}) {
  const [dragIdx, setDragIdx] = useState(null);
  const [overIdx, setOverIdx] = useState(null);

  return (
    <Card>
      <BlockStack gap="300">
        <InlineStack align="space-between" blockAlign="center">
          <Text as="h2" variant="headingSm">
            Menu Items ({items.length}/{MAX_ITEMS})
          </Text>
          <Text as="span" variant="bodySm" tone="subdued">
            Drag ⋮⋮
          </Text>
        </InlineStack>

        <BlockStack gap="150">
          {items.map((it, idx) => {
            const isSelected = it.id === selectedItemId;
            const meta = ITEM_TYPE_META[it.type] || { label: it.type };
            const cls = [
              "mc-s-tree-row",
              isSelected ? "mc-s-tree-row-selected" : "",
              overIdx === idx && dragIdx !== idx ? "mc-s-tree-row-dragover" : "",
            ]
              .filter(Boolean)
              .join(" ");

            return (
              <div
                key={it.id}
                className={cls}
                draggable
                onDragStart={() => setDragIdx(idx)}
                onDragOver={(e) => {
                  e.preventDefault();
                  setOverIdx(idx);
                }}
                onDragLeave={() => setOverIdx((prev) => (prev === idx ? null : prev))}
                onDrop={() => {
                  if (dragIdx !== null && dragIdx !== idx) onReorder(dragIdx, idx);
                  setDragIdx(null);
                  setOverIdx(null);
                }}
                onDragEnd={() => {
                  setDragIdx(null);
                  setOverIdx(null);
                }}
                onClick={() => onSelectItem(it.id)}
                style={{ opacity: dragIdx === idx ? 0.45 : it.enabled ? 1 : 0.58 }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "7px", minWidth: 0 }}>
                  <span style={{ cursor: "grab", color: "#94a3b8", userSelect: "none", fontSize: "13px" }}>
                    ⋮⋮
                  </span>
                  <SvgIcon name={it.icon} size={14} />
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: "13px", fontWeight: isSelected ? 700 : 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {it.label}
                    </div>
                    <div style={{ display: "flex", gap: "4px", marginTop: "2px", alignItems: "center" }}>
                      <Badge size="small" tone={meta.tone}>{meta.label}</Badge>
                      {it.badge && <Badge size="small" tone="success">{it.badge}</Badge>}
                    </div>
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: "2px", flexShrink: 0 }}>
                  <button
                    type="button"
                    className="mc-s-icon-btn"
                    title={it.enabled ? "Hide item" : "Show item"}
                    aria-label={it.enabled ? `Hide ${it.label}` : `Show ${it.label}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleEnabled(it.id, !it.enabled);
                    }}
                  >
                    <SvgIcon name={it.enabled ? "eye" : "eyeOff"} size={13} />
                  </button>
                  <button
                    type="button"
                    className="mc-s-icon-btn"
                    disabled={idx === 0}
                    title="Move up"
                    aria-label="Move up"
                    onClick={(e) => {
                      e.stopPropagation();
                      onReorder(idx, idx - 1);
                    }}
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    className="mc-s-icon-btn"
                    disabled={idx === items.length - 1}
                    title="Move down"
                    aria-label="Move down"
                    onClick={(e) => {
                      e.stopPropagation();
                      onReorder(idx, idx + 1);
                    }}
                  >
                    ↓
                  </button>
                </div>
              </div>
            );
          })}
        </BlockStack>

        <Divider />

        <BlockStack gap="150">
          <Text as="span" variant="bodySm" tone="subdued">Quick add item</Text>
          <InlineStack gap="100" wrap>
            {ITEM_TYPE_OPTIONS.map((opt) => (
              <Button
                key={opt.value}
                size="slim"
                disabled={items.length >= MAX_ITEMS}
                onClick={() => onAddItem(opt.value)}
              >
                + {opt.value === "dropdown" ? "Dropdown" : opt.value === "tabbed" ? "Tabbed" : opt.value === "tree" ? "Tree" : opt.value === "mega" ? "Mega" : "Link"}
              </Button>
            ))}
          </InlineStack>
        </BlockStack>
      </BlockStack>
    </Card>
  );
}

// =====================================================================
// Right Inspector Panel (Focused single-item editor)
// =====================================================================

function LinksListEditor({ links, max, onChange, showIcon = false, showBadge = true }) {
  const rowClass = showIcon && showBadge ? "mc-s-link-row" : showBadge || showIcon ? "mc-s-link-row-4" : "mc-s-link-row-3";
  return (
    <BlockStack gap="200">
      {links.map((l) => (
        <div key={l.id} className={rowClass}>
          <TextField
            label="Label"
            labelHidden
            placeholder="Label"
            value={l.label}
            onChange={(v) => onChange(patchById(links, l.id, { label: v }))}
            autoComplete="off"
          />
          <TextField
            label="URL"
            labelHidden
            placeholder="/collections/all"
            value={l.url}
            onChange={(v) => onChange(patchById(links, l.id, { url: v }))}
            autoComplete="off"
          />
          {showIcon && (
            <Select
              label="Icon"
              labelHidden
              options={ICON_OPTIONS}
              value={l.icon || ""}
              onChange={(v) => onChange(patchById(links, l.id, { icon: v }))}
            />
          )}
          {showBadge && (
            <TextField
              label="Badge"
              labelHidden
              placeholder="NEW"
              value={l.badge || ""}
              onChange={(v) => onChange(patchById(links, l.id, { badge: v }))}
              autoComplete="off"
            />
          )}
          <Button
            size="slim"
            variant="plain"
            tone="critical"
            onClick={() => onChange(removeById(links, l.id))}
          >
            Remove
          </Button>
        </div>
      ))}
      <InlineStack>
        <Button
          size="slim"
          disabled={links.length >= max}
          onClick={() => onChange([...links, createLink("New Link", "/collections/all")])}
        >
          + Add link
        </Button>
      </InlineStack>
    </BlockStack>
  );
}

function ItemInspectorPanel({
  item,
  totalItems,
  catalog,
  onUpdateItem,
  onDuplicateItem,
  onDeleteItem,
}) {
  const [openBlocks, setOpenBlocks] = useState({});
  const [dragBlockIdx, setDragBlockIdx] = useState(null);
  const [overBlockIdx, setOverBlockIdx] = useState(null);
  const [colPick, setColPick] = useState({});
  const [tagDraft, setTagDraft] = useState({});

  useEffect(() => {
    // Expand first block automatically when switching items
    if (item?.type === "mega" && item.blocks[0]) {
      setOpenBlocks({ [item.blocks[0].id]: true });
    } else {
      setOpenBlocks({});
    }
  }, [item?.id, item?.type]);

  if (!item) return null;

  const productOptions = [
    { label: "— Pick store product —", value: "" },
    ...catalog.products.map((p) => ({ label: p.title, value: p.handle })),
  ];
  const collectionOptions = [
    { label: "— Pick collection —", value: "" },
    ...catalog.collections.map((c) => ({ label: c.title, value: c.handle })),
  ];

  const handleTypeChange = (nextType) => {
    onUpdateItem(item.id, (cur) => {
      const next = { ...cur, type: nextType };
      if (nextType === "mega" && next.blocks.length === 0) {
        next.blocks = [createBlock("links"), createBlock("banner")];
      } else if (nextType === "tabbed" && next.tabs.length === 0) {
        next.tabs = [createTab("New Arrivals"), createTab("Featured")];
      } else if (nextType === "tree" && next.groups.length === 0) {
        next.groups = [createTreeGroup("Category Group")];
      } else if (nextType === "dropdown" && next.links.length === 0) {
        next.links = [createLink("All Products", "/collections/all")];
      }
      return next;
    });
  };

  const updateBlock = (blockId, updater) =>
    onUpdateItem(item.id, (cur) => ({
      ...cur,
      blocks: patchById(cur.blocks, blockId, updater),
    }));

  const insertCollectionLink = (blockId) => {
    const handle = colPick[blockId];
    if (!handle) return;
    const col = catalog.collections.find((c) => c.handle === handle);
    const rawTag = String(tagDraft[blockId] || "").trim();
    const tagSlug = rawTag.toLowerCase().replace(/\s+/g, "-");
    const url = tagSlug
      ? `/collections/${handle}/${encodeURIComponent(tagSlug)}`
      : `/collections/${handle}`;
    const label = tagSlug ? `${col?.title || handle} (${rawTag})` : col?.title || handle;
    updateBlock(blockId, (b) =>
      b.links.length >= MAX_LINKS
        ? b
        : { ...b, links: [...b.links, createLink(label.slice(0, 48), url)] }
    );
    setTagDraft((prev) => ({ ...prev, [blockId]: "" }));
  };

  const pickProduct = (blockId, handle) => {
    const prod = catalog.products.find((p) => p.handle === handle);
    if (!prod) return;
    updateBlock(blockId, {
      handle: prod.handle,
      productTitle: prod.title.slice(0, 80),
      price: prod.price,
      url: `/products/${prod.handle}`,
      imageUrl: prod.imageUrl,
    });
  };

  return (
    <Card>
      <BlockStack gap="400">
        <InlineStack align="space-between" blockAlign="center" wrap>
          <InlineStack gap="200" blockAlign="center">
            <Text as="h2" variant="headingMd">
              {item.label || "Untitled Item"}
            </Text>
            <Badge tone={ITEM_TYPE_META[item.type]?.tone}>
              {ITEM_TYPE_META[item.type]?.label || item.type}
            </Badge>
            {!item.enabled && <Badge tone="warning">Hidden</Badge>}
          </InlineStack>
          <InlineStack gap="150">
            <Button size="slim" disabled={totalItems >= MAX_ITEMS} onClick={() => onDuplicateItem(item)}>
              Duplicate
            </Button>
            <Button size="slim" tone="critical" disabled={totalItems <= 1} onClick={() => onDeleteItem(item.id)}>
              Delete
            </Button>
          </InlineStack>
        </InlineStack>

        <InlineGrid columns={{ xs: 1, sm: 3 }} gap="200">
          <TextField
            label="Label"
            value={item.label}
            onChange={(v) => onUpdateItem(item.id, { label: v })}
            autoComplete="off"
          />
          <Select
            label="Template"
            options={ITEM_TYPE_OPTIONS}
            value={item.type}
            onChange={handleTypeChange}
          />
          <TextField
            label="URL (direct link / fallback)"
            placeholder="/collections/all"
            value={item.url}
            onChange={(v) => onUpdateItem(item.id, { url: v })}
            autoComplete="off"
          />
          <Select
            label="Icon"
            options={ICON_OPTIONS}
            value={item.icon}
            onChange={(v) => onUpdateItem(item.id, { icon: v })}
          />
          <TextField
            label="Badge text"
            placeholder="NEW / HOT / SALE"
            value={item.badge}
            onChange={(v) => onUpdateItem(item.id, { badge: v })}
            autoComplete="off"
          />
          {item.type === "mega" && (
            <Select
              label="Desktop grid columns"
              options={[
                { label: "2 columns", value: "2" },
                { label: "3 columns", value: "3" },
                { label: "4 columns", value: "4" },
              ]}
              value={String(item.columns)}
              onChange={(v) => onUpdateItem(item.id, { columns: parseInt(v, 10) })}
            />
          )}
        </InlineGrid>

        <InlineStack gap="400" wrap>
          <Checkbox
            label="Visible in navigation"
            checked={item.enabled}
            onChange={(v) => onUpdateItem(item.id, { enabled: v })}
          />
          <Checkbox
            label="Open direct link in new tab"
            checked={item.openInNewTab}
            onChange={(v) => onUpdateItem(item.id, { openInNewTab: v })}
          />
        </InlineStack>

        {item.type === "link" && (
          <Banner tone="info">
            Direct links navigate straight to the URL above with no dropdown panel.
          </Banner>
        )}

        {/* ===== MEGA BLOCK EDITOR (Accordion cards) ===== */}
        {item.type === "mega" && (
          <>
            <Divider />
            <BlockStack gap="300">
              <InlineStack align="space-between" blockAlign="center" wrap>
                <Text as="h3" variant="headingSm">
                  Content Blocks ({item.blocks.length}/{MAX_BLOCKS}) — click to expand, drag ⋮⋮ to reorder
                </Text>
                <InlineStack gap="100" wrap>
                  {BLOCK_TYPE_OPTIONS.map((bt) => (
                    <Button
                      key={bt.value}
                      size="slim"
                      disabled={item.blocks.length >= MAX_BLOCKS}
                      onClick={() => {
                        const created = createBlock(bt.value);
                        onUpdateItem(item.id, (cur) => ({ ...cur, blocks: [...cur.blocks, created] }));
                        setOpenBlocks((prev) => ({ ...prev, [created.id]: true }));
                      }}
                    >
                      + {bt.short}
                    </Button>
                  ))}
                </InlineStack>
              </InlineStack>

              <BlockStack gap="200">
                {item.blocks.map((b, bi) => {
                  const isOpen = openBlocks[b.id] === true;
                  const cardCls = [
                    "mc-s-block-card",
                    overBlockIdx === bi && dragBlockIdx !== bi ? "mc-s-block-card-dragover" : "",
                  ]
                    .filter(Boolean)
                    .join(" ");

                  return (
                    <div
                      key={b.id}
                      className={cardCls}
                      draggable
                      onDragStart={() => setDragBlockIdx(bi)}
                      onDragOver={(e) => {
                        e.preventDefault();
                        setOverBlockIdx(bi);
                      }}
                      onDragLeave={() => setOverBlockIdx((prev) => (prev === bi ? null : prev))}
                      onDrop={() => {
                        if (dragBlockIdx !== null && dragBlockIdx !== bi) {
                          onUpdateItem(item.id, (cur) => ({
                            ...cur,
                            blocks: arrayMove(cur.blocks, dragBlockIdx, bi),
                          }));
                        }
                        setDragBlockIdx(null);
                        setOverBlockIdx(null);
                      }}
                      onDragEnd={() => {
                        setDragBlockIdx(null);
                        setOverBlockIdx(null);
                      }}
                    >
                      <div
                        className="mc-s-block-head"
                        onClick={() => setOpenBlocks((p) => ({ ...p, [b.id]: !isOpen }))}
                      >
                        <InlineStack gap="200" blockAlign="center">
                          <span style={{ cursor: "grab", color: "#94a3b8", userSelect: "none" }}>⋮⋮</span>
                          <Badge tone="info">{b.type}</Badge>
                          <Text as="span" variant="bodySm" fontWeight="semibold">
                            {b.title || `Block ${bi + 1}`}
                          </Text>
                        </InlineStack>
                        <InlineStack gap="100" blockAlign="center">
                          <button
                            type="button"
                            className="mc-s-icon-btn"
                            disabled={bi === 0}
                            onClick={(e) => {
                              e.stopPropagation();
                              onUpdateItem(item.id, (cur) => ({
                                ...cur,
                                blocks: arrayMove(cur.blocks, bi, bi - 1),
                              }));
                            }}
                          >
                            ↑
                          </button>
                          <button
                            type="button"
                            className="mc-s-icon-btn"
                            disabled={bi === item.blocks.length - 1}
                            onClick={(e) => {
                              e.stopPropagation();
                              onUpdateItem(item.id, (cur) => ({
                                ...cur,
                                blocks: arrayMove(cur.blocks, bi, bi + 1),
                              }));
                            }}
                          >
                            ↓
                          </button>
                          <Button
                            size="slim"
                            variant="plain"
                            disabled={item.blocks.length >= MAX_BLOCKS}
                            onClick={(e) => {
                              e.stopPropagation();
                              const copy = cloneWithNewId(b, "b", "", 60);
                              onUpdateItem(item.id, (cur) => ({
                                ...cur,
                                blocks: [...cur.blocks, copy],
                              }));
                              setOpenBlocks((p) => ({ ...p, [copy.id]: true }));
                            }}
                          >
                            Copy
                          </Button>
                          <Button
                            size="slim"
                            variant="plain"
                            tone="critical"
                            onClick={(e) => {
                              e.stopPropagation();
                              onUpdateItem(item.id, (cur) => ({
                                ...cur,
                                blocks: removeById(cur.blocks, b.id),
                              }));
                            }}
                          >
                            Remove
                          </Button>
                          <SvgIcon
                            name="chevron"
                            size={14}
                            style={{
                              transform: isOpen ? "rotate(180deg)" : "none",
                              transition: "transform 0.16s ease",
                            }}
                          />
                        </InlineStack>
                      </div>

                      <Collapsible open={isOpen} id={`mc-blk-${b.id}`}>
                        <Box padding="300">
                          <BlockStack gap="200">
                            <TextField
                              label="Block heading"
                              value={b.title}
                              onChange={(v) => updateBlock(b.id, { title: v })}
                              autoComplete="off"
                            />

                            {b.type === "links" && (
                              <BlockStack gap="200">
                                {catalog.collections.length > 0 && (
                                  <Box padding="200" background="bg-surface-secondary" borderRadius="200">
                                    <InlineGrid columns={{ xs: 1, sm: 3 }} gap="200">
                                      <Select
                                        label="Collection"
                                        options={collectionOptions}
                                        value={colPick[b.id] || ""}
                                        onChange={(v) => setColPick((p) => ({ ...p, [b.id]: v }))}
                                      />
                                      <TextField
                                        label="Tag filter (optional)"
                                        placeholder="e.g. summer"
                                        value={tagDraft[b.id] || ""}
                                        onChange={(v) => setTagDraft((p) => ({ ...p, [b.id]: v }))}
                                        autoComplete="off"
                                      />
                                      <Box paddingBlockStart="600">
                                        <Button
                                          size="slim"
                                          disabled={!colPick[b.id] || b.links.length >= MAX_LINKS}
                                          onClick={() => insertCollectionLink(b.id)}
                                        >
                                          Insert link
                                        </Button>
                                      </Box>
                                    </InlineGrid>
                                  </Box>
                                )}
                                <LinksListEditor
                                  links={b.links}
                                  max={MAX_LINKS}
                                  showIcon
                                  showBadge
                                  onChange={(nextLinks) => updateBlock(b.id, { links: nextLinks })}
                                />
                              </BlockStack>
                            )}

                            {b.type === "product" && (
                              <BlockStack gap="200">
                                {catalog.products.length > 0 && (
                                  <Select
                                    label="Pick store product (auto-fills snapshot)"
                                    options={productOptions}
                                    value={b.handle}
                                    onChange={(v) => pickProduct(b.id, v)}
                                  />
                                )}
                                <InlineGrid columns={{ xs: 1, sm: 2 }} gap="200">
                                  <TextField label="Title" value={b.productTitle} onChange={(v) => updateBlock(b.id, { productTitle: v })} autoComplete="off" />
                                  <TextField label="Price label" value={b.price} onChange={(v) => updateBlock(b.id, { price: v })} autoComplete="off" />
                                  <TextField label="Product URL" value={b.url} onChange={(v) => updateBlock(b.id, { url: v })} autoComplete="off" />
                                  <TextField label="Image URL" placeholder="https://cdn.shopify.com/..." value={b.imageUrl} onChange={(v) => updateBlock(b.id, { imageUrl: v })} autoComplete="off" />
                                  <TextField label="Badge" value={b.badge} onChange={(v) => updateBlock(b.id, { badge: v })} autoComplete="off" />
                                  <TextField label="CTA label" value={b.cta} onChange={(v) => updateBlock(b.id, { cta: v })} autoComplete="off" />
                                </InlineGrid>
                              </BlockStack>
                            )}

                            {b.type === "banner" && (
                              <InlineGrid columns={{ xs: 1, sm: 2 }} gap="200">
                                <TextField label="Subtitle" value={b.subtitle} onChange={(v) => updateBlock(b.id, { subtitle: v })} autoComplete="off" />
                                <TextField label="CTA label" value={b.cta} onChange={(v) => updateBlock(b.id, { cta: v })} autoComplete="off" />
                                <TextField label="Link URL" value={b.url} onChange={(v) => updateBlock(b.id, { url: v })} autoComplete="off" />
                                <Select
                                  label="Gradient tone (no image)"
                                  options={[
                                    { label: "Dark gradient", value: "dark" },
                                    { label: "Light gradient", value: "light" },
                                  ]}
                                  value={b.tone}
                                  onChange={(v) => updateBlock(b.id, { tone: v })}
                                />
                                <TextField label="Image URL" placeholder="https://cdn.shopify.com/..." value={b.imageUrl} onChange={(v) => updateBlock(b.id, { imageUrl: v })} autoComplete="off" />
                                <TextField label="Hover swap image URL" value={b.hoverImageUrl} onChange={(v) => updateBlock(b.id, { hoverImageUrl: v })} autoComplete="off" />
                              </InlineGrid>
                            )}

                            {b.type === "masonry" && (
                              <BlockStack gap="200">
                                {b.items.map((m) => (
                                  <InlineGrid key={m.id} columns={{ xs: 1, sm: 3 }} gap="150">
                                    <TextField label="Caption" labelHidden placeholder="Caption" value={m.caption} onChange={(v) => updateBlock(b.id, { items: patchById(b.items, m.id, { caption: v }) })} autoComplete="off" />
                                    <TextField label="Link" labelHidden placeholder="/collections/all" value={m.url} onChange={(v) => updateBlock(b.id, { items: patchById(b.items, m.id, { url: v }) })} autoComplete="off" />
                                    <TextField label="Image URL" labelHidden placeholder="Image URL (optional)" value={m.imageUrl} onChange={(v) => updateBlock(b.id, { items: patchById(b.items, m.id, { imageUrl: v }) })} autoComplete="off" />
                                  </InlineGrid>
                                ))}
                                <InlineStack gap="150">
                                  <Button size="slim" disabled={b.items.length >= MAX_MASONRY} onClick={() => updateBlock(b.id, { items: [...b.items, { id: uid("m"), caption: "Highlight", url: "/collections/all", imageUrl: "" }] })}>
                                    + Tile
                                  </Button>
                                  <Button size="slim" disabled={b.items.length <= 2} onClick={() => updateBlock(b.id, { items: b.items.slice(0, -1) })}>
                                    − Remove last
                                  </Button>
                                </InlineStack>
                              </BlockStack>
                            )}

                            {b.type === "search" && (
                              <TextField
                                label="Placeholder text"
                                value={b.placeholder}
                                onChange={(v) => updateBlock(b.id, { placeholder: v })}
                                autoComplete="off"
                              />
                            )}

                            {b.type === "contact" && (
                              <InlineGrid columns={{ xs: 1, sm: 2 }} gap="200">
                                <TextField label="Helper note" value={b.note} onChange={(v) => updateBlock(b.id, { note: v })} autoComplete="off" />
                                <TextField label="Submit button text" value={b.submitLabel} onChange={(v) => updateBlock(b.id, { submitLabel: v })} autoComplete="off" />
                              </InlineGrid>
                            )}
                          </BlockStack>
                        </Box>
                      </Collapsible>
                    </div>
                  );
                })}
              </BlockStack>
            </BlockStack>
          </>
        )}

        {/* ===== TABBED EDITOR ===== */}
        {item.type === "tabbed" && (
          <>
            <Divider />
            <BlockStack gap="300">
              <InlineStack align="space-between" blockAlign="center">
                <Text as="h3" variant="headingSm">Tabs ({item.tabs.length}/{MAX_TABS})</Text>
                <Button
                  size="slim"
                  disabled={item.tabs.length >= MAX_TABS}
                  onClick={() => onUpdateItem(item.id, (cur) => ({ ...cur, tabs: [...cur.tabs, createTab("New Tab")] }))}
                >
                  + Add tab
                </Button>
              </InlineStack>
              {item.tabs.map((t) => (
                <Box key={t.id} padding="300" background="bg-surface-secondary" borderRadius="200">
                  <BlockStack gap="200">
                    <InlineStack align="space-between" blockAlign="center">
                      <Text as="span" variant="headingSm">{t.label}</Text>
                      <Button
                        size="slim"
                        variant="plain"
                        tone="critical"
                        disabled={item.tabs.length <= 1}
                        onClick={() => onUpdateItem(item.id, (cur) => ({ ...cur, tabs: removeById(cur.tabs, t.id) }))}
                      >
                        Remove tab
                      </Button>
                    </InlineStack>
                    <InlineGrid columns={{ xs: 1, sm: 2 }} gap="200">
                      <TextField label="Tab label" value={t.label} onChange={(v) => onUpdateItem(item.id, (cur) => ({ ...cur, tabs: patchById(cur.tabs, t.id, { label: v }) }))} autoComplete="off" />
                      <TextField label="Tab URL" value={t.url} onChange={(v) => onUpdateItem(item.id, (cur) => ({ ...cur, tabs: patchById(cur.tabs, t.id, { url: v }) }))} autoComplete="off" />
                      <TextField label="Banner title" value={t.bannerTitle} onChange={(v) => onUpdateItem(item.id, (cur) => ({ ...cur, tabs: patchById(cur.tabs, t.id, { bannerTitle: v }) }))} autoComplete="off" />
                      <TextField label="Banner CTA" value={t.bannerCta} onChange={(v) => onUpdateItem(item.id, (cur) => ({ ...cur, tabs: patchById(cur.tabs, t.id, { bannerCta: v }) }))} autoComplete="off" />
                      <TextField label="Banner image URL" value={t.bannerImage} onChange={(v) => onUpdateItem(item.id, (cur) => ({ ...cur, tabs: patchById(cur.tabs, t.id, { bannerImage: v }) }))} autoComplete="off" />
                      <TextField label="Hover image URL" value={t.bannerHover} onChange={(v) => onUpdateItem(item.id, (cur) => ({ ...cur, tabs: patchById(cur.tabs, t.id, { bannerHover: v }) }))} autoComplete="off" />
                    </InlineGrid>
                    <LinksListEditor
                      links={t.links}
                      max={10}
                      showIcon
                      showBadge
                      onChange={(nextLinks) =>
                        onUpdateItem(item.id, (cur) => ({
                          ...cur,
                          tabs: patchById(cur.tabs, t.id, { links: nextLinks }),
                        }))
                      }
                    />
                  </BlockStack>
                </Box>
              ))}
            </BlockStack>
          </>
        )}

        {/* ===== TREE EDITOR ===== */}
        {item.type === "tree" && (
          <>
            <Divider />
            <BlockStack gap="300">
              <InlineStack align="space-between" blockAlign="center">
                <Text as="h3" variant="headingSm">Tree Groups ({item.groups.length}/{MAX_GROUPS})</Text>
                <Button
                  size="slim"
                  disabled={item.groups.length >= MAX_GROUPS}
                  onClick={() => onUpdateItem(item.id, (cur) => ({ ...cur, groups: [...cur.groups, createTreeGroup("New Group")] }))}
                >
                  + Add group
                </Button>
              </InlineStack>
              {item.groups.map((g) => (
                <Box key={g.id} padding="300" background="bg-surface-secondary" borderRadius="200">
                  <BlockStack gap="200">
                    <InlineGrid columns={{ xs: 1, sm: 3 }} gap="150">
                      <TextField label="Group title" value={g.label} onChange={(v) => onUpdateItem(item.id, (cur) => ({ ...cur, groups: patchById(cur.groups, g.id, { label: v }) }))} autoComplete="off" />
                      <TextField label="Group URL" value={g.url} onChange={(v) => onUpdateItem(item.id, (cur) => ({ ...cur, groups: patchById(cur.groups, g.id, { url: v }) }))} autoComplete="off" />
                      <Box paddingBlockStart="600">
                        <Button
                          size="slim"
                          variant="plain"
                          tone="critical"
                          disabled={item.groups.length <= 1}
                          onClick={() => onUpdateItem(item.id, (cur) => ({ ...cur, groups: removeById(cur.groups, g.id) }))}
                        >
                          Remove group
                        </Button>
                      </Box>
                    </InlineGrid>
                    <LinksListEditor
                      links={g.links}
                      max={10}
                      showIcon={false}
                      showBadge={false}
                      onChange={(nextLinks) =>
                        onUpdateItem(item.id, (cur) => ({
                          ...cur,
                          groups: patchById(cur.groups, g.id, { links: nextLinks }),
                        }))
                      }
                    />
                  </BlockStack>
                </Box>
              ))}
            </BlockStack>
          </>
        )}

        {/* ===== DROPDOWN EDITOR (3-level) ===== */}
        {item.type === "dropdown" && (
          <>
            <Divider />
            <BlockStack gap="300">
              <InlineStack align="space-between" blockAlign="center">
                <Text as="h3" variant="headingSm">Dropdown Links ({item.links.length}/{MAX_LINKS})</Text>
                <Button
                  size="slim"
                  disabled={item.links.length >= MAX_LINKS}
                  onClick={() => onUpdateItem(item.id, (cur) => ({ ...cur, links: [...cur.links, createLink("New Link", "/collections/all")] }))}
                >
                  + Add link
                </Button>
              </InlineStack>
              {item.links.map((l) => (
                <Box key={l.id} padding="300" background="bg-surface-secondary" borderRadius="200">
                  <BlockStack gap="200">
                    <div className="mc-s-link-row">
                      <TextField label="Label" labelHidden value={l.label} onChange={(v) => onUpdateItem(item.id, (cur) => ({ ...cur, links: patchById(cur.links, l.id, { label: v }) }))} autoComplete="off" />
                      <TextField label="URL" labelHidden value={l.url} onChange={(v) => onUpdateItem(item.id, (cur) => ({ ...cur, links: patchById(cur.links, l.id, { url: v }) }))} autoComplete="off" />
                      <Select label="Icon" labelHidden options={ICON_OPTIONS} value={l.icon || ""} onChange={(v) => onUpdateItem(item.id, (cur) => ({ ...cur, links: patchById(cur.links, l.id, { icon: v }) }))} />
                      <TextField label="Badge" labelHidden placeholder="NEW" value={l.badge} onChange={(v) => onUpdateItem(item.id, (cur) => ({ ...cur, links: patchById(cur.links, l.id, { badge: v }) }))} autoComplete="off" />
                      <Button size="slim" variant="plain" tone="critical" onClick={() => onUpdateItem(item.id, (cur) => ({ ...cur, links: removeById(cur.links, l.id) }))}>
                        Remove
                      </Button>
                    </div>
                    {(l.children || []).map((c) => (
                      <InlineGrid key={c.id} columns={{ xs: 1, sm: 3 }} gap="150">
                        <TextField label="Sub-label" labelHidden value={c.label} onChange={(v) => onUpdateItem(item.id, (cur) => ({ ...cur, links: patchById(cur.links, l.id, (row) => ({ ...row, children: patchById(row.children, c.id, { label: v }) })) }))} autoComplete="off" />
                        <TextField label="Sub-URL" labelHidden value={c.url} onChange={(v) => onUpdateItem(item.id, (cur) => ({ ...cur, links: patchById(cur.links, l.id, (row) => ({ ...row, children: patchById(row.children, c.id, { url: v }) })) }))} autoComplete="off" />
                        <Button size="slim" variant="plain" tone="critical" onClick={() => onUpdateItem(item.id, (cur) => ({ ...cur, links: patchById(cur.links, l.id, (row) => ({ ...row, children: removeById(row.children, c.id) })) }))}>
                          Remove
                        </Button>
                      </InlineGrid>
                    ))}
                    <InlineStack>
                      <Button
                        size="slim"
                        disabled={(l.children || []).length >= MAX_CHILDREN}
                        onClick={() => onUpdateItem(item.id, (cur) => ({ ...cur, links: patchById(cur.links, l.id, (row) => ({ ...row, children: [...(row.children || []), { id: uid("c"), label: "Sub-link", url: "/collections/all" }] })) }))}
                      >
                        + 3rd-level link
                      </Button>
                    </InlineStack>
                  </BlockStack>
                </Box>
              ))}
            </BlockStack>
          </>
        )}
      </BlockStack>
    </Card>
  );
}

// =====================================================================
// Appearance Studio (Visual palettes + RangeSliders + Indicator controls)
// =====================================================================

function AppearanceStudio({ style: st, onUpdateStyle }) {
  const activePaletteId = COLOR_THEMES.find(
    (p) =>
      p.colors.barBg.toLowerCase() === st.barBg.toLowerCase() &&
      p.colors.panelBg.toLowerCase() === st.panelBg.toLowerCase() &&
      p.colors.accentBg.toLowerCase() === st.accentBg.toLowerCase()
  )?.id;

  return (
    <div className="mc-s-appearance-grid">
      <Card>
        <BlockStack gap="400">
          <Text as="h2" variant="headingMd">Theme Palettes &amp; Colors</Text>

          <div className="mc-s-palette-grid">
            {COLOR_THEMES.map((p) => (
              <button
                key={p.id}
                type="button"
                className={`mc-s-palette-card ${activePaletteId === p.id ? "mc-s-palette-card-active" : ""}`}
                onClick={() => onUpdateStyle(p.colors)}
              >
                <div style={{ height: "22px", background: p.colors.barBg, borderBottom: `1px solid ${p.colors.borderColor}`, display: "flex", alignItems: "center", justifyContent: "center", gap: "5px" }}>
                  <span style={{ width: "16px", height: "3px", borderRadius: "2px", background: p.colors.barText, opacity: 0.8 }} />
                  <span style={{ width: "16px", height: "3px", borderRadius: "2px", background: p.colors.barText, opacity: 0.8 }} />
                  <span style={{ width: "16px", height: "3px", borderRadius: "2px", background: p.colors.barText, opacity: 0.8 }} />
                </div>
                <div style={{ padding: "8px 10px", background: p.colors.panelBg, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: "12px", fontWeight: 600, color: p.colors.panelText }}>
                    {p.label}
                  </span>
                  <span style={{ width: "12px", height: "12px", borderRadius: "999px", background: p.colors.accentBg, border: "1px solid rgba(0,0,0,0.12)" }} />
                </div>
              </button>
            ))}
          </div>

          <Divider />

          <InlineGrid columns={{ xs: 1, sm: 2 }} gap="300">
            <ColorChipInput label="Bar background" value={st.barBg} onChange={(v) => onUpdateStyle({ barBg: v })} />
            <ColorChipInput label="Bar text" value={st.barText} onChange={(v) => onUpdateStyle({ barText: v })} />
            <ColorChipInput label="Panel background" value={st.panelBg} onChange={(v) => onUpdateStyle({ panelBg: v })} />
            <ColorChipInput label="Panel text" value={st.panelText} onChange={(v) => onUpdateStyle({ panelText: v })} />
            <ColorChipInput label="Muted text" value={st.mutedText} onChange={(v) => onUpdateStyle({ mutedText: v })} />
            <ColorChipInput label="Border line" value={st.borderColor} onChange={(v) => onUpdateStyle({ borderColor: v })} />
            <ColorChipInput label="Accent / Badge bg" value={st.accentBg} onChange={(v) => onUpdateStyle({ accentBg: v })} />
            <ColorChipInput label="Accent / Badge text" value={st.accentText} onChange={(v) => onUpdateStyle({ accentText: v })} />
          </InlineGrid>
        </BlockStack>
      </Card>

      <BlockStack gap="400">
        <Card>
          <BlockStack gap="300">
            <Text as="h2" variant="headingMd">Dimensions &amp; Spacing</Text>
            <RangeSlider
              label={`Bar height (desktop): ${st.barHeight}px`}
              value={st.barHeight}
              min={36}
              max={84}
              step={2}
              output
              onChange={(v) => onUpdateStyle({ barHeight: Number(v) })}
            />
            <RangeSlider
              label={`Menu item spacing: ${st.itemGap}px`}
              value={st.itemGap}
              min={12}
              max={72}
              step={2}
              output
              onChange={(v) => onUpdateStyle({ itemGap: Number(v) })}
            />
            <RangeSlider
              label={`Side edge padding: ${st.innerPadX}px`}
              value={st.innerPadX}
              min={12}
              max={64}
              step={4}
              output
              onChange={(v) => onUpdateStyle({ innerPadX: Number(v) })}
            />
            <RangeSlider
              label={`Panel drop offset: ${st.panelGap}px`}
              value={st.panelGap}
              min={0}
              max={16}
              step={2}
              output
              onChange={(v) => onUpdateStyle({ panelGap: Number(v) })}
            />
            <RangeSlider
              label={`Font size: ${st.fontSize}px`}
              value={st.fontSize}
              min={12}
              max={18}
              step={1}
              output
              onChange={(v) => onUpdateStyle({ fontSize: Number(v) })}
            />
            <RangeSlider
              label={`Corner radius: ${st.radius}px`}
              value={st.radius}
              min={0}
              max={20}
              step={2}
              output
              onChange={(v) => onUpdateStyle({ radius: Number(v) })}
            />
          </BlockStack>
        </Card>

        <Card>
          <BlockStack gap="300">
            <Text as="h2" variant="headingMd">Typography, Effects &amp; Behavior</Text>
            <InlineGrid columns={{ xs: 1, sm: 2 }} gap="300">
              <Select
                label="Font stack (zero CDN)"
                options={[
                  { label: "Inherit theme font", value: "inherit" },
                  { label: "System Sans", value: "sans" },
                  { label: "Editorial Serif", value: "serif" },
                  { label: "Monospace", value: "mono" },
                ]}
                value={st.fontFamily}
                onChange={(v) => onUpdateStyle({ fontFamily: v })}
              />
              <Select
                label="Font weight"
                options={[
                  { label: "Medium (500)", value: "500" },
                  { label: "Semibold (600)", value: "600" },
                  { label: "Bold (700)", value: "700" },
                ]}
                value={String(st.fontWeight)}
                onChange={(v) => onUpdateStyle({ fontWeight: parseInt(v, 10) })}
              />
              <Select
                label="Alignment"
                options={[
                  { label: "Centered", value: "center" },
                  { label: "Left aligned", value: "left" },
                  { label: "Space between", value: "space-between" },
                ]}
                value={st.align}
                onChange={(v) => onUpdateStyle({ align: v })}
              />
              <Select
                label="Max container width"
                options={[
                  { label: "1200px", value: "1200" },
                  { label: "1280px", value: "1280" },
                  { label: "1440px", value: "1440" },
                  { label: "Full width (100%)", value: "0" },
                ]}
                value={String(st.maxWidth)}
                onChange={(v) => onUpdateStyle({ maxWidth: parseInt(v, 10) })}
              />
              <Select
                label="Hover / open indicator"
                options={[
                  { label: "Bottom underline", value: "underline" },
                  { label: "Soft pill highlight", value: "pill" },
                  { label: "Accent dot", value: "dot" },
                  { label: "None", value: "none" },
                ]}
                value={st.indicatorStyle}
                onChange={(v) => onUpdateStyle({ indicatorStyle: v })}
              />
              <Select
                label="Panel shadow"
                options={[
                  { label: "Soft elevated", value: "soft" },
                  { label: "Crisp subtle", value: "crisp" },
                  { label: "Flat (no shadow)", value: "none" },
                ]}
                value={st.panelShadow}
                onChange={(v) => onUpdateStyle({ panelShadow: v })}
              />
              <Select
                label="Open trigger"
                options={[
                  { label: "Hover + keyboard", value: "hover" },
                  { label: "Click only", value: "click" },
                ]}
                value={st.trigger}
                onChange={(v) => onUpdateStyle({ trigger: v })}
              />
              <Select
                label="Panel animation"
                options={[
                  { label: "Smooth fade", value: "fade" },
                  { label: "Slide down", value: "slide" },
                  { label: "None", value: "none" },
                ]}
                value={st.animation}
                onChange={(v) => onUpdateStyle({ animation: v })}
              />
              <Select
                label="Mobile breakpoint"
                options={[
                  { label: "768px (Compact)", value: "768" },
                  { label: "900px (Default)", value: "900" },
                  { label: "1024px (Early drawer)", value: "1024" },
                ]}
                value={String(st.mobileBreakpoint)}
                onChange={(v) => onUpdateStyle({ mobileBreakpoint: parseInt(v, 10) })}
              />
              <Select
                label="Panel z-index"
                options={[
                  { label: "15 (Ultra-safe)", value: "15" },
                  { label: "35 (Recommended)", value: "35" },
                  { label: "60", value: "60" },
                  { label: "100", value: "100" },
                ]}
                value={String(st.panelZ)}
                onChange={(v) => onUpdateStyle({ panelZ: parseInt(v, 10) })}
              />
            </InlineGrid>

            <Divider />

            <InlineStack gap="400" wrap>
              <Checkbox
                label="Uppercase labels"
                checked={st.uppercase}
                onChange={(v) => onUpdateStyle({ uppercase: v })}
              />
              <Checkbox
                label="Sticky bar"
                checked={st.sticky}
                onChange={(v) => onUpdateStyle({ sticky: v })}
              />
              <Checkbox
                label="Top border line"
                checked={st.showTopBorder}
                onChange={(v) => onUpdateStyle({ showTopBorder: v })}
              />
            </InlineStack>
          </BlockStack>
        </Card>
      </BlockStack>
    </div>
  );
}

// =====================================================================
// Settings, Targeting, Backup & Theme Setup View
// =====================================================================

function TargetingAndBackupView({
  menu,
  state,
  catalog,
  onPatchMenu,
  onImportState,
  onLoadPreset,
  onRefreshSnapshots,
}) {
  const [importText, setImportText] = useState("");
  const [msg, setMsg] = useState(null);

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(state, null, 2));
      setMsg({ tone: "success", text: "Backup JSON copied to clipboard." });
    } catch {
      setImportText(JSON.stringify(state, null, 2));
      setMsg({ tone: "warning", text: "Clipboard unavailable — copy manually from the box below." });
    }
  };

  const handleDownloadJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "megacraft-menu-backup.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setMsg({ tone: "success", text: "Downloaded megacraft-menu-backup.json." });
  };

  const handleImport = () => {
    try {
      const clean = sanitizeConfig(JSON.parse(importText));
      onImportState(clean);
      setMsg({ tone: "success", text: "Configuration loaded. Review preview and click Save & Publish." });
    } catch {
      setMsg({ tone: "critical", text: "Invalid JSON format. Check brackets and quotes." });
    }
  };

  return (
    <div className="mc-s-settings-grid">
      <BlockStack gap="400">
        <Card>
          <BlockStack gap="300">
            <Text as="h2" variant="headingMd">
              Market &amp; Language Targeting — &ldquo;{menu.name}&rdquo;
            </Text>
            <Text as="p" variant="bodySm" tone="subdued">
              Leave both blank to match all storefronts. When multiple slots exist, exact market + locale match scores highest, falling back to your Default slot.
            </Text>
            <InlineGrid columns={{ xs: 1, sm: 2 }} gap="300">
              <TextField
                label="Market handles"
                placeholder="e.g., us, ca, au"
                helpText="Lowercase comma-separated Shopify localization.market.handle."
                value={menu.markets}
                onChange={(v) => onPatchMenu({ markets: v })}
                autoComplete="off"
              />
              <TextField
                label="Locale ISO codes"
                placeholder="e.g., en, fr, de, es"
                helpText="Matches full ISO (en-US) or base language (en)."
                value={menu.locales}
                onChange={(v) => onPatchMenu({ locales: v })}
                autoComplete="off"
              />
            </InlineGrid>
          </BlockStack>
        </Card>

        <Card>
          <BlockStack gap="300">
            <InlineStack align="space-between" blockAlign="center" wrap>
              <Text as="h2" variant="headingMd">JSON Backup &amp; Restore</Text>
              <InlineStack gap="150">
                <Button size="slim" onClick={handleCopyJson}>Copy JSON</Button>
                <Button size="slim" onClick={handleDownloadJson}>Download .json</Button>
              </InlineStack>
            </InlineStack>
            {msg && (
              <Banner tone={msg.tone} onDismiss={() => setMsg(null)}>
                {msg.text}
              </Banner>
            )}
            <TextField
              label="Paste MegaCraft Menu JSON"
              multiline={6}
              monospaced
              value={importText}
              onChange={setImportText}
              autoComplete="off"
            />
            <InlineStack>
              <Button disabled={!importText.trim()} onClick={handleImport}>
                Validate &amp; Load
              </Button>
            </InlineStack>
          </BlockStack>
        </Card>
      </BlockStack>

      <BlockStack gap="400">
        <Card>
          <BlockStack gap="200">
            <Text as="h2" variant="headingMd">Add to Your Theme</Text>
            <Text as="p" variant="bodySm">
              1. Open <strong>Online Store → Themes → Customize</strong> and stay in the <strong>Sections</strong> tab (App Block, not App Embed).
            </Text>
            <Text as="p" variant="bodySm">
              2. Directly below Header, click <strong>Add section → Apps → MegaCraft Menu</strong>.
            </Text>
            <Text as="p" variant="bodySm">
              3. Keep your theme&apos;s <strong>Header</strong> visible so Logo, Search, Account, and Cart icons stay accessible. If your theme shows duplicate text links, clear only the Menu picker inside Header settings.
            </Text>
            <Text as="p" variant="bodySm">
              4. Choose <strong>Auto (match market/locale)</strong> or pin <strong>Slot 1–5</strong>, then click <strong>Save</strong>.
            </Text>
          </BlockStack>
        </Card>

        <Card>
          <BlockStack gap="300">
            <Text as="h2" variant="headingMd">Catalog Sync &amp; Starter Presets</Text>
            <InlineStack align="space-between" blockAlign="center" wrap>
              <Text as="span" variant="bodySm" tone="subdued">
                Loaded {catalog.products.length} products &amp; {catalog.collections.length} collections
              </Text>
              <Button
                size="slim"
                disabled={catalog.products.length === 0}
                onClick={onRefreshSnapshots}
              >
                Refresh snapshots
              </Button>
            </InlineStack>
            <Divider />
            <Text as="span" variant="bodySm" tone="subdued">
              Replace current slot &ldquo;{menu.name}&rdquo; with a starter preset:
            </Text>
            <InlineStack gap="150" wrap>
              <Button size="slim" onClick={() => onLoadPreset("general")}>General Store</Button>
              <Button size="slim" onClick={() => onLoadPreset("fashion")}>Fashion Editorial</Button>
              <Button size="slim" onClick={() => onLoadPreset("home")}>Home &amp; Living</Button>
              <Button size="slim" onClick={() => onLoadPreset("tech")}>Tech &amp; Gear</Button>
            </InlineStack>
          </BlockStack>
        </Card>
      </BlockStack>
    </div>
  );
}

// =====================================================================
// Main Studio Controller
// =====================================================================

export default function MegaCraftStudio() {
  const { ownerId, shopName, shopDomain, data: initialData, catalog } = useLoaderData();
  const actionResult = useActionData();
  const submit = useSubmit();
  const navigation = useNavigation();

  const saving = navigation.state === "submitting";
  const [baseline, setBaseline] = useState(initialData);
  const [state, dispatch] = useReducer(menuReducer, initialData);

  const [activeMenuIdx, setActiveMenuIdx] = useState(0);
  const [selectedItemId, setSelectedItemId] = useState(initialData.menus[0]?.items[0]?.id || "");
  const [studioMode, setStudioMode] = useState("structure"); // structure | appearance | settings
  const [viewport, setViewport] = useState("desktop");
  const [showSampleHeader, setShowSampleHeader] = useState(true);
  const [previewCollapsed, setPreviewCollapsed] = useState(false);
  const [panelOpen, setPanelOpen] = useState(true);
  const [noticeOpen, setNoticeOpen] = useState(false);

  const safeMenuIdx = Math.min(activeMenuIdx, Math.max(0, state.menus.length - 1));
  const activeMenu = state.menus[safeMenuIdx];
  const activeItem =
    activeMenu?.items.find((it) => it.id === selectedItemId) || activeMenu?.items[0] || null;

  const payloadString = useMemo(() => JSON.stringify(state), [state]);
  const payloadBytes = payloadString.length;
  const isDirty = useMemo(
    () => payloadString !== JSON.stringify(baseline),
    [payloadString, baseline]
  );

  useEffect(() => {
    if (actionResult) {
      setNoticeOpen(true);
      if (actionResult.savedPayload) {
        dispatch({ type: "REPLACE_ALL", payload: actionResult.savedPayload });
        setBaseline(actionResult.savedPayload);
      }
    }
  }, [actionResult]);

  const handleSave = useCallback(() => {
    setNoticeOpen(false);
    submit({ ownerId, payload: payloadString }, { method: "post" });
  }, [ownerId, payloadString, submit]);

  // Ctrl+S / Cmd+S quick save shortcut
  const saveRef = useRef(handleSave);
  saveRef.current = handleSave;
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        if (!saving) saveRef.current();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [saving]);

  const handleSwitchSlot = (idx) => {
    setActiveMenuIdx(idx);
    setSelectedItemId(state.menus[idx]?.items[0]?.id || "");
  };

  const handleAddSlot = (presetId = "general") => {
    if (state.menus.length >= MAX_MENUS) return;
    dispatch({ type: "ADD_SLOT", presetId });
    setActiveMenuIdx(state.menus.length);
  };

  const handleDeleteSlot = () => {
    if (state.menus.length <= 1) return;
    const nextIdx = Math.max(0, safeMenuIdx - 1);
    dispatch({ type: "DELETE_SLOT", menuIndex: safeMenuIdx });
    setActiveMenuIdx(nextIdx);
  };

  const handleAddItem = (type) => {
    if (activeMenu.items.length >= MAX_ITEMS) return;
    const created = createMenuItem(
      type,
      type === "link" ? "New Link" : type === "tabbed" ? "Categories" : type === "tree" ? "Directory" : "New Menu"
    );
    dispatch({ type: "ADD_ITEM", menuIndex: safeMenuIdx, item: created });
    setSelectedItemId(created.id);
    setPanelOpen(created.type !== "link");
  };

  const handleDuplicateItem = (item) => {
    if (activeMenu.items.length >= MAX_ITEMS) return;
    const copy = cloneWithNewId(item, "it", " Copy", 36);
    dispatch({ type: "DUPLICATE_ITEM", menuIndex: safeMenuIdx, copy });
    setSelectedItemId(copy.id);
  };

  const handleDeleteItem = (itemId) => {
    if (activeMenu.items.length <= 1) return;
    const nextFirst = activeMenu.items.find((it) => it.id !== itemId);
    dispatch({ type: "DELETE_ITEM", menuIndex: safeMenuIdx, itemId });
    if (selectedItemId === itemId) {
      setSelectedItemId(nextFirst?.id || "");
    }
  };

  return (
    <Page
      fullWidth
      title="MegaCraft Menu"
      titleMetadata={
        <InlineStack gap="150" blockAlign="center">
          {isDirty ? (
            <Badge tone="attention">Unsaved changes</Badge>
          ) : (
            <Badge tone="success">Published</Badge>
          )}
          <StorageMeter bytes={payloadBytes} />
        </InlineStack>
      }
      subtitle="Studio Builder · Theme App Block with zero external network requests."
      primaryAction={{
        content: saving ? "Publishing..." : "Save & Publish",
        onAction: handleSave,
        loading: saving,
      }}
      secondaryActions={[
        ...(isDirty
          ? [
              {
                content: "Discard",
                onAction: () => {
                  dispatch({ type: "REPLACE_ALL", payload: baseline });
                },
              },
            ]
          : []),
      ]}
    >
      <style>{STUDIO_CSS}</style>

      <BlockStack gap="400">
        {noticeOpen && actionResult && (
          <Banner
            tone={actionResult.saved ? "success" : "critical"}
            title={actionResult.message}
            onDismiss={() => setNoticeOpen(false)}
          />
        )}

        {/* Workspace Top Bar: Slots + Mode Switcher */}
        <Card padding="300">
          <BlockStack gap="300">
            <InlineStack align="space-between" blockAlign="center" wrap>
              <InlineStack gap="150" blockAlign="center" wrap>
                {state.menus.map((m, idx) => {
                  const active = idx === safeMenuIdx;
                  const isDefault = m.id === state.defaultMenuId;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      className={`mc-s-slot-pill ${active ? "mc-s-slot-pill-active" : ""}`}
                      onClick={() => handleSwitchSlot(idx)}
                    >
                      {isDefault && <span className="mc-s-slot-dot" title="Default menu" />}
                      <span>{m.name}</span>
                    </button>
                  );
                })}
                <Button
                  size="slim"
                  variant="plain"
                  disabled={state.menus.length >= MAX_MENUS}
                  onClick={() => handleAddSlot("general")}
                >
                  + New slot ({state.menus.length}/{MAX_MENUS})
                </Button>
              </InlineStack>

              <div className="mc-s-mode-bar" role="tablist" aria-label="Editor workspace mode">
                <button
                  type="button"
                  role="tab"
                  aria-selected={studioMode === "structure"}
                  className={`mc-s-mode-btn ${studioMode === "structure" ? "mc-s-mode-btn-active" : ""}`}
                  onClick={() => setStudioMode("structure")}
                >
                  Structure
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={studioMode === "appearance"}
                  className={`mc-s-mode-btn ${studioMode === "appearance" ? "mc-s-mode-btn-active" : ""}`}
                  onClick={() => setStudioMode("appearance")}
                >
                  Appearance
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={studioMode === "settings"}
                  className={`mc-s-mode-btn ${studioMode === "settings" ? "mc-s-mode-btn-active" : ""}`}
                  onClick={() => setStudioMode("settings")}
                >
                  Settings
                </button>
              </div>
            </InlineStack>

            <InlineStack align="space-between" blockAlign="center" wrap>
              <div style={{ minWidth: "220px", maxWidth: "280px" }}>
                <TextField
                  label="Active slot name"
                  labelHidden
                  prefix={<Text as="span" variant="bodySm" tone="subdued">Slot {safeMenuIdx + 1}:</Text>}
                  value={activeMenu.name}
                  onChange={(v) =>
                    dispatch({ type: "PATCH_MENU", menuIndex: safeMenuIdx, patch: { name: v } })
                  }
                  autoComplete="off"
                />
              </div>
              <InlineStack gap="150" wrap>
                {state.defaultMenuId !== activeMenu.id && (
                  <Button
                    size="slim"
                    onClick={() =>
                      dispatch({ type: "SET_DEFAULT_SLOT", menuId: activeMenu.id })
                    }
                  >
                    Set as default
                  </Button>
                )}
                <Button
                  size="slim"
                  disabled={state.menus.length >= MAX_MENUS}
                  onClick={() => {
                    dispatch({ type: "DUPLICATE_SLOT", menuIndex: safeMenuIdx });
                    setActiveMenuIdx(state.menus.length);
                  }}
                >
                  Duplicate slot
                </Button>
                <Button
                  size="slim"
                  tone="critical"
                  disabled={state.menus.length <= 1}
                  onClick={handleDeleteSlot}
                >
                  Delete slot
                </Button>
              </InlineStack>
            </InlineStack>
          </BlockStack>
        </Card>

        {/* Full-Width Live Storefront Stage */}
        <StorefrontStagePreview
          menu={activeMenu}
          shopName={shopName}
          shopDomain={shopDomain}
          selectedItemId={activeItem?.id}
          onSelectItem={(id) => {
            setSelectedItemId(id);
            setPanelOpen(true);
          }}
          viewport={viewport}
          onViewportChange={setViewport}
          showSampleHeader={showSampleHeader}
          onToggleSampleHeader={() => setShowSampleHeader((v) => !v)}
          collapsed={previewCollapsed}
          onToggleCollapsed={() => setPreviewCollapsed((v) => !v)}
          panelOpen={panelOpen}
          onTogglePanelOpen={() => setPanelOpen((v) => !v)}
        />

        {/* Workspace Content */}
        {studioMode === "structure" && (
          <div className="mc-s-workspace">
            <MenuOutlineRail
              items={activeMenu.items}
              selectedItemId={activeItem?.id}
              onSelectItem={(id) => {
                setSelectedItemId(id);
                setPanelOpen(true);
              }}
              onToggleEnabled={(itemId, enabled) =>
                dispatch({
                  type: "UPDATE_ITEM",
                  menuIndex: safeMenuIdx,
                  itemId,
                  updater: { enabled },
                })
              }
              onReorder={(from, to) =>
                dispatch({ type: "REORDER_ITEMS", menuIndex: safeMenuIdx, from, to })
              }
              onAddItem={handleAddItem}
            />
            <ItemInspectorPanel
              item={activeItem}
              totalItems={activeMenu.items.length}
              catalog={catalog}
              onUpdateItem={(itemId, updater) =>
                dispatch({
                  type: "UPDATE_ITEM",
                  menuIndex: safeMenuIdx,
                  itemId,
                  updater,
                })
              }
              onDuplicateItem={handleDuplicateItem}
              onDeleteItem={handleDeleteItem}
            />
          </div>
        )}

        {studioMode === "appearance" && (
          <AppearanceStudio
            style={activeMenu.style}
            onUpdateStyle={(patch) =>
              dispatch({ type: "PATCH_STYLE", menuIndex: safeMenuIdx, patch })
            }
          />
        )}

        {studioMode === "settings" && (
          <TargetingAndBackupView
            menu={activeMenu}
            state={state}
            catalog={catalog}
            onPatchMenu={(patch) =>
              dispatch({ type: "PATCH_MENU", menuIndex: safeMenuIdx, patch })
            }
            onImportState={(payload) => {
              dispatch({ type: "REPLACE_ALL", payload });
              setActiveMenuIdx(0);
              setSelectedItemId(payload.menus[0]?.items[0]?.id || "");
            }}
            onLoadPreset={(presetId) => {
              dispatch({ type: "LOAD_PRESET", menuIndex: safeMenuIdx, presetId });
              const fresh = buildPresetMenu(presetId, activeMenu.id, activeMenu.name);
              setSelectedItemId(fresh.items[0]?.id || "");
              setStudioMode("structure");
            }}
            onRefreshSnapshots={() =>
              dispatch({
                type: "REFRESH_SNAPSHOTS",
                menuIndex: safeMenuIdx,
                products: catalog.products,
              })
            }
          />
        )}
      </BlockStack>
    </Page>
  );
}
