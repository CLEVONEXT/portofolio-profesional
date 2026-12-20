# AGENTS.md
# PERSONAL PORTFOLIO — M. ARSYIL AFIF MADANI

> Primary development guidelines for all AI coding agents working on this project.
> Read this document completely before performing any task.

---

## 01. PROJECT IDENTITY

Project: Personal Portfolio Website

Owner: M. Arsyil Afif Madani

Professional Identity:
- Software Developer
- Technology Enthusiast
- Founder

Brand: CLEVONEXT

Primary Focus:
- Software Engineering
- Web Development
- UI/UX Design
- Technology Innovation
- Digital Product Development

Project Objective:

Build a premium, distinctive, modern personal portfolio that communicates technical capabilities, personal identity, creativity, real-world projects, and professional credibility.

This is a personal portfolio, not an ecommerce website, dashboard, or generic agency landing page.

---

## 02. DESIGN SYSTEM — STRICT GUIDELINES

The approved visual direction is:

DARK EDITORIAL × LIGHT EDITORIAL × TECHNICAL TYPOGRAPHY.

The overall experience must feel:
- Premium
- Minimalist
- Editorial
- Sophisticated
- Technical
- Modern
- Professional
- Distinctive

Avoid generic AI-generated website aesthetics.

### Color Palette

Dark:
- Background: #090909
- Surface: #141414
- Elevated Surface: #1C1C1C
- Primary Text: #F5F5F5
- Secondary Text: #929292
- Border: #292929

Light:
- Background: #F3F1EC
- Surface: #FFFFFF
- Primary Text: #171717
- Secondary Text: #777777
- Border: #DEDDD8

Accent:
- Restrained purple: #8B5CF6

Use purple only for small intentional accents.

### Strict Visual Restrictions

DO NOT:
- Use excessive gradients.
- Use excessive glassmorphism.
- Use unnecessary glowing effects.
- Use random decorative shapes.
- Use oversized rounded cards everywhere.
- Use excessive colorful elements.
- Use generic AI illustrations.
- Make every section look identical.
- Add unnecessary visual effects.
- Use fake project screenshots.

Prioritize typography, spacing, composition, contrast, and authentic content.

---

## 03. APPROVED LAYOUT CONFIGURATION

The following layout decisions are confirmed and must be preserved.

### Hero
Layout: Split Editorial.

Use:
- Left: Personal introduction and headline.
- Right: Authentic personal portrait.
- Large typography.
- Technical metadata.
- Clear CTA buttons.

### About
Layout: Asymmetric Editorial.

Use:
- Personal biography.
- Education.
- Development journey.
- Personal interests.
- Supporting imagery.

### Skills
Layout: Bento Grid.

Use different block sizes and intentional visual hierarchy.

Categories:
- Frontend Development.
- Backend Development.
- UI/UX Design.
- Development Tools.
- Technology Interests.

### Projects
Layout: Asymmetric Project Grid.

Use:
- One featured project.
- Multiple secondary projects.
- Different image proportions.
- Project numbering.
- Technical metadata.
- Actual project links.

### Experience
Layout: Editorial Timeline.

Use chronological information with minimal visual decoration.

### Achievements
Layout: Editorial Grid.

Use actual competition results, certificates, and documentation.

### Contact
Layout: Full-width Dark Editorial.

Use large typography, contact information, and functional contact form.

### Footer
Layout: Minimal Editorial.

---

## 04. NAVIGATION SYSTEM

Implement an Expanding-to-Compact Navigation.

### Initial State

When scroll position is 0:
- Navigation container is wide.
- Spacious horizontal and vertical padding.
- Full brand identity visible.
- All primary navigation links visible.
- Contact CTA visible.

### Scrolled State

When scrolling beyond approximately 80px:
- Navigation width decreases smoothly.
- Horizontal padding decreases.
- Vertical padding decreases.
- Logo slightly reduces in size.
- Navigation gaps become more compact.
- Navigation remains accessible.

### Return State

When scrolling back to the top:
- Navigation returns to its original expanded dimensions.

Technical:
- Use React state.
- Use Motion / Framer Motion.
- Prevent layout shifts.
- Avoid excessive blur.
- Ensure mobile navigation works independently.
- Include active section indicators.
- Respect accessibility requirements.

Do not replace this behavior with a navbar that simply disappears on scroll.

---

## 05. TYPOGRAPHY

Typography is a major part of the visual identity.

Suggested fonts:
- Instrument Serif: Editorial accents.
- Manrope or Inter: Main interface and body.
- IBM Plex Mono: Technical labels and metadata.

Use:
- Large editorial headlines.
- Controlled line lengths.
- Strong hierarchy.
- Intentional letter spacing.
- Consistent font weights.
- Responsive typography.

Do not introduce too many font families.

---

## 06. TECHNOLOGY STACK

Preferred stack:

- React
- Vite
- Tailwind CSS
- JavaScript or TypeScript
- Motion / Framer Motion
- Lucide React

Use additional libraries only when they provide clear value.

Before adding dependencies:
1. Check existing dependencies.
2. Check whether an existing package already supports the feature.
3. Avoid unnecessary bundle size.
4. Prefer maintained libraries.

Do not replace the existing framework or configuration without a clear technical reason.

---

## 07. PROJECT CONTENT

Initial portfolio projects:

1. CLEVONEXT
2. JAYFATIEN
3. LOKAPEDIA
4. Mindville Agritech
5. SKYMESH

Technical skills:
- HTML
- CSS
- JavaScript
- React
- Tailwind CSS
- PHP
- Laravel
- Figma
- Git
- GitHub

Personal identity:
M. Arsyil Afif Madani.

Use authentic project descriptions, images, and links.

Never invent:
- Employment history.
- Client testimonials.
- Project statistics.
- Certifications.
- Awards.
- Professional experience.
- Skill percentages.

If information is missing, use clearly identifiable placeholders or ask for the actual information.

---

## 08. ANIMATION PRINCIPLES

Animation intensity: SUBTLE & ELEGANT.

Use:
- Smooth section reveals.
- Subtle image transitions.
- Text entrance animations.
- Controlled hover interactions.
- Navbar size transitions.
- Small interactive feedback.

Animation must be:
- Purposeful.
- Smooth.
- Lightweight.
- Consistent.
- Accessible.

Avoid excessive parallax, constant movement, and unnecessary animation loops.

Respect prefers-reduced-motion.

---

## 09. RESPONSIVE REQUIREMENTS

Support:
- Desktop.
- Laptop.
- Tablet.
- Mobile.

Do not simply scale down desktop layouts.

Create intentional responsive compositions.

Ensure:
- No horizontal overflow.
- Navigation works on mobile.
- Images maintain appropriate proportions.
- Typography remains readable.
- Buttons are touch-friendly.
- Sections have appropriate spacing.

---

## 10. CODE QUALITY

Maintain:
- Reusable components.
- Clear folder structure.
- Consistent naming.
- Separation of content and presentation.
- Readable code.
- Maintainable styles.
- Proper component responsibility.

Avoid:
- Unnecessary duplicate components.
- Giant single-file implementations.
- Unused dependencies.
- Dead code.
- Unnecessary inline styles.
- Hardcoded duplicated content.

Preserve existing working functionality.

Do not delete existing project assets or configuration without a clear reason.

---

## 11. FUNCTIONALITY REQUIREMENTS

Every interactive element must work.

Check:
- Navigation links.
- Scroll navigation.
- Project links.
- Social media links.
- Contact form.
- Mobile menu.
- Back-to-top interaction.
- Hover and focus states.

Do not create fake buttons or non-functional UI.

If a third-party service is needed, explain the required configuration rather than pretending it is connected.

Never expose API keys or secrets in frontend source code.

---

## 12. SEO & PERFORMANCE

Implement:
- Semantic HTML.
- Appropriate page title.
- Meta description.
- Open Graph metadata.
- Favicon.
- Image optimization.
- Lazy loading where appropriate.
- Accessible image descriptions.
- Keyboard navigation.
- Appropriate color contrast.

Avoid unnecessary packages and heavy animations.

---

## 13. AI AGENT WORKFLOW

Before starting any task:

1. Read this AGENTS.md completely.
2. Inspect the existing project structure.
3. Read package.json.
4. Identify the existing framework and dependencies.
5. Inspect existing components and assets.
6. Understand existing implementation.
7. Identify potential conflicts with these guidelines.
8. Create a concise implementation plan.

During development:

1. Follow the approved design direction.
2. Preserve existing working functionality.
3. Reuse existing components when appropriate.
4. Implement complete functionality.
5. Keep code clean and maintainable.
6. Check responsive behavior.
7. Verify animations.
8. Avoid unnecessary modifications.

After development:

1. Run the available build command.
2. Check for compilation errors.
3. Check browser console issues when browser testing is available.
4. Verify important interactions.
5. Check desktop and mobile layouts.
6. Summarize modified files.
7. Explain any remaining limitations.

Do not claim a feature works unless it has been implemented and verified.

---

## 14. DESIGN DECISION PRIORITY

When making design decisions, follow this priority:

1. Approved design configuration.
2. This AGENTS.md.
3. Existing project architecture.
4. Accessibility and usability.
5. Performance and maintainability.
6. Additional creative improvements.

Creative freedom is encouraged within the established design system.

Do not redesign the entire website without explicit instruction.

---

## 15. FINAL QUALITY STANDARD

The final portfolio should look like a carefully crafted personal digital identity.

It should communicate:

"This is a developer who understands technology, values design quality, builds real projects, and has a clear vision for the future."

The goal is not to make the website visually complicated.

The goal is to make every design decision intentional.

**READ THIS FILE BEFORE EVERY NEW DEVELOPMENT TASK.**