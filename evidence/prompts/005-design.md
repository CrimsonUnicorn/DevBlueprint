I am satisfied with the revised MVP scope. Let's move to the DESIGN stage.

Go through AGENTS.md and all the existing project documentation before making any technical decisions.

I am considering Next.js, TypeScript, Tailwind CSS, shadcn/ui, PostgreSQL, Prisma, Zod and the OpenAI API. I would prefer a modular monolith rather than separate frontend and backend services since I am building this project alone.

Evaluate this stack and let me know if there are simpler or better alternatives.

I want you to design the following:

- Overall system architecture and module responsibilities.
- Database schema, entity relationships and data persistence.
- API endpoints with request and response contracts.
- Application folder structure.
- Frontend pages, components and user workflows.
- AI generation workflow and structured output validation.
- Requirement-to-task relationships and dependency validation.
- Markdown and ZIP export mechanism.
- Export freshness tracking.
- Authentication, security and error handling.
- Testing strategy for the core MVP features.

Make sure approved requirements, architecture, tasks and exported documents use consistent structured data as their source of truth.

Keep the architecture simple, maintainable and extensible. Avoid overengineering and do not introduce unnecessary services or dependencies.

Create or update the relevant Markdown documentation for the technical design. Make sure every P0 requirement is covered by the proposed architecture.

Update the decision log, progress tracker and session evidence.

Do not start implementation, install packages or initialize Next.js yet.

Once finished, explain your technical decisions, trade-offs, potential risks and anything that requires my approval before implementation.
