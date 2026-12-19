# Architectural reference projects

Use these projects as sources of architectural ideas, not as templates to copy. The relevant pattern depends on the package being built. When exact current details matter, inspect the upstream repository and official documentation rather than relying on memory.

## React: multi-package repository

Repository: https://github.com/facebook/react

Use React as a reference when reasoning about a large repository containing related packages.

Potential lessons to investigate:
- Distinct package boundaries and responsibilities.
- Shared development infrastructure across packages.
- Coordinated changes across related packages.
- Package-specific build and test needs.
- Explicit public and internal interfaces.

Do not assume every directory is an independently published package or that every repository should reproduce React's release process. Verify the current structure and use only patterns relevant to the task.

## Zod: focused TypeScript library

Repository: https://github.com/colinhacks/zod

Use Zod as a reference when designing a focused library with a coherent runtime and type-level API.

Potential lessons to investigate:
- A discoverable primary API.
- Alignment between runtime behavior and inferred TypeScript types.
- Public API cohesion.
- Documentation organized around usage and API behavior.
- Compatibility considerations for a widely consumed library.

Do not copy Zod's API or internal implementation. Select patterns based on the requirements of the package being built.

## Zustand: core and integrations

Repository: https://github.com/pmndrs/zustand

Use Zustand as a reference when a library has a small core and optional framework-specific integrations or entry points.

Potential lessons to investigate:
- Separating core functionality from integrations.
- Clear entry points for different usage contexts.
- Peer dependency choices for host frameworks.
- Keeping core dependencies limited.
- Testing integrations independently.

Do not add adapters, integrations, or subpath exports solely to imitate Zustand. Introduce them only when they solve an actual use case.

## Applying a reference

For each pattern considered, record:
1. The problem it solves.
2. Whether that problem exists in the current project.
3. The complexity and maintenance cost it adds.
4. A simpler alternative, if one exists.
5. How the adopted design will be tested and documented.

A reference is inspiration, not evidence that a particular design is universally appropriate.
