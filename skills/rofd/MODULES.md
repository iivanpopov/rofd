# Domain Modules & IoC

## Placement

Place a module under `src/app/<route>/_/modules/<name>/` at the lowest common ancestor of its current consumers. Include pathless layouts and route groups. A single page can own a module. When another route needs its public API, move the module to their nearest common ancestor. If only one helper is shared, lift just that helper.

- A cart used by `shop/catalog` and `shop/checkout` lives at `app/shop/_/modules/cart/`. Both import `#app/shop/_/modules/cart`. The admin routes cannot import it.
- In both reference apps, `(catalog)` and `products/$productId` use `ProductCard`. Their shared product module lives at `app/_/modules/products/` and exposes `#app/_/modules/products`.

## When to encapsulate

Start with the smallest unit that can own the behavior. A filter shared by several pages can stay in `_/components/`. A form can keep a private hook and validation schema inside its component directory.

Consider a module when you can answer both questions concretely.

1. What operation or component should callers use? For example, a checkout page needs to change a quantity and display the cart total.
2. Which decisions should callers never have to coordinate? For example, changing quantity must enforce stock limits, reapply discounts and update the total together.

Expose that contract through `index.ts`. Keep state, validation and calculations private. A folder that only re-exports unrelated files adds no useful boundary. File count, nesting depth and the number of consumers alone do not justify a module.

An existing module can own a related operation with one consumer. In the examples, `products` owns `ProductForm`, its validation, mutations and cache updates. Keep `useProductForm` private to the form. The app controls the overlay and navigation.

Large or non-trivial modules may include a concise `README.md` at the module root documenting responsibility, public API, and usage.

## Private Submodules vs Transit Families

- **Private submodules (`src/app/<route>/_/modules/<parent>/modules/<child>/index.ts`):** use when a subordinate domain belongs conceptually to a parent module. Submodules may read parent internal types/contracts without forming cycles; external consumers interact solely through the parent's `index.ts`.
- **Transit families (`src/app/<route>/_/modules/<family>/`):** use when a domain needs multiple independent public entry points for tree-shaking, code splitting, or distinct provider contracts (`#app/_/modules/oauth/google`, `#app/_/modules/oauth/apple`). Expose each direct child through its own `index.ts` and omit the family root index. The linter detects these entries automatically. Reserve slice names, `types`, `modules` and `_` for structural directories. Add `modules/<family>/_/` only when the entries share private implementation.

## Breaking Cross-Module Cycles

Unidirectional imports between sibling modules are valid; resolve mutual coupling in order:

1. **Hierarchy:** demote the subordinate module into a private submodule (`modules/<parent>/modules/<child>/`).
2. **Transit family:** extract a private `_/` core shared across sibling public entries.
3. **IoC:** invert mutual or upward dependencies from `app/` at the composition root.

## Inversion of Control (IoC) & Role-Free Composition

Keep modules and portable code independent of route files, app infrastructure and role flags.

- Export headless logic and composable primitives from modules; assemble role-specific layouts and app wiring inside `src/app/`.
- Inject app capabilities (routing, navigation, notifications, role actions) from `app/` through composition or callbacks rather than importing `app/` inside a module.
- Apply IoC pragmatically — only where an actual upward dependency or cycle exists.
