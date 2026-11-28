# MCT Corporation — Official Website

<p align="center">
  <strong>Micro Central Technology</strong><br>
  Thoughtful websites, useful applications, and practical digital experiences.
</p>

<p align="center">
  <a href="https://mctofficial.pages.dev/"><img src="https://img.shields.io/badge/Live%20Website-mctofficial.pages.dev-2458e8?style=for-the-badge&logo=cloudflarepages&logoColor=white" alt="Live website"></a>
  <img src="https://img.shields.io/badge/Status-Active-16a34a?style=for-the-badge" alt="Project status">
  <img src="https://img.shields.io/badge/Language-English-64748b?style=for-the-badge" alt="English website">
</p>

**Live website:** [https://mctofficial.pages.dev](https://mctofficial.pages.dev)

---

## About MCT Corporation

MCT Corporation (Micro Central Technology) is a Sri Lankan technology brand established on **10 January 2023**. The website presents MCT's digital services, solutions, applications, and project enquiry facilities.

The goal of the platform is to make it easier for individuals, businesses, and organisations to explore MCT's work, learn about available services, submit project requirements, and follow the progress of submitted projects.

## Explore the website

| Section | Description |
| --- | --- |
| **Home** | Introduction to MCT Corporation, its approach, services, capabilities, and featured information. |
| **About** | MCT's story, vision, mission, values, and founder information. |
| **Services** | Information about custom web development, web applications, UI/UX design, and maintenance and support. |
| **Solutions** | A dedicated area for exploring MCT's digital solutions. |
| **Apps** | Public application directory showing applications published by MCT Corporation. |
| **Project Unit** | Project enquiry form for website and Windows application requests, including website package selection. |
| **Project Tracking** | Signed-in customers can view their submitted projects, tracking codes, current statuses, and project updates. |
| **My Account** | Account access using Google or email and password. |
| **Contact** | Contact information and a message form that prepares an email using the visitor's email application. |
| **Legal** | Terms and privacy information linked from the account experience. |

## Website features

### Project enquiries
- Submit website or Windows application project enquiries.
- Select from the available website packages or describe a custom requirement.
- Provide project details and contact information.
- Sign in to an MCT account before submitting a project.
- Complete Cloudflare Turnstile security verification.
- Receive a project tracking code after a successful submission.

### Project tracking
- Access project submissions associated with the signed-in account.
- Review project information and tracking codes.
- Check the latest project status and administrative updates.
- Refresh the project list when needed.

### MCT Apps directory
- Displays applications marked as published.
- Loads app names, descriptions, categories, versions, icons, and access links from the app collection.
- Provides a clear empty state when no applications are published.

### Account experience
- Google authentication.
- Email and password registration and sign-in.
- Email verification for newly created email accounts.
- Password reset support.
- Account terms and privacy acknowledgement.

### Shared website experience
- Responsive layouts for desktop, tablet, and mobile screens.
- Shared navigation and footer components.
- Active-page navigation states and mobile navigation.
- Accessibility features such as skip links, labels, and reduced-motion support.
- Search and social sharing metadata on key pages.

## Tools and technologies

The repository uses a lightweight web stack and connected platform services.

| Technology / Tool | Purpose in this project |
| --- | --- |
| **HTML5** | Page structure and semantic content. |
| **CSS3** | Layout, responsive styling, visual design, and animations. |
| **JavaScript (ES modules)** | Interactive interface behaviour and application logic. |
| **Firebase Authentication** | Google and email/password account access. |
| **Cloud Firestore** | Application directory data and connected application data. |
| **Cloudflare Pages** | Hosting and delivery of the website. |
| **Cloudflare Turnstile** | Security verification on project submissions. |
| **Cloudflare Pages Functions / API routes** | Server-side project submission and customer project retrieval endpoints. |
| **GitHub** | Source control and project development workflow. |
| **Lucide icons** | Interface iconography where included by the website. |
| **HONOR Sans** | Typography used by selected website pages. |

The homepage also presents a broader languages and technologies toolkit, including HTML5, CSS3, JavaScript, PHP, Python, TypeScript, Java, C#, C++, SQL, Ruby, Go, and Kotlin. These are shown as technology capabilities; they should not be interpreted as dependencies used by every page of this website.

## Repository structure

The project is organised as a multi-page website. The following is a guide to the main directories and files:

```text
mctui/
├── index.html                 # Main homepage
├── about.html                 # About MCT Corporation
├── services.html              # Services information
├── solutions.html              # Solutions information
├── contact.html                # Contact page
├── apps/
│   └── index.html              # Public MCT Apps directory
├── project-unit/
│   └── index.html              # Project enquiry form
├── project-tracking/
│   └── index.html              # Customer project tracking
├── auth/
│   └── signin.html             # Account access
├── components/                 # Shared page components
├── assets/
│   ├── css/                    # Stylesheets
│   ├── js/                     # JavaScript modules and page logic
│   ├── images/                 # Website images
│   ├── icons/                  # Logos, icons, and artwork
│   └── fonts/                  # Local font assets
└── README.md
```

Some routes and server-side handlers are provided by the deployed Cloudflare environment. The directory list above highlights the main website areas rather than every file in the repository.

## Local development

This is a browser-based website. You can preview the static pages locally with a local web server.

1. Clone the repository:

   ```bash
   git clone https://github.com/dasindusanujana/mctui.git
   cd mctui
   ```

2. Start a local static server from the repository root. For example, if Python is installed:

   ```bash
   python -m http.server 8000
   ```

3. Open [http://localhost:8000](http://localhost:8000) in your browser.

> **Note:** A static preview is suitable for inspecting the page layouts and front-end interactions. Features that depend on Firebase authentication, Firestore, Cloudflare Turnstile, or server-side API routes require the corresponding project configuration and deployed services. Do not commit private credentials, service-account files, or production secrets to the repository.

## Deployment

The live site is hosted at **[mctofficial.pages.dev](https://mctofficial.pages.dev)**.

For deployments managed through Cloudflare Pages:

1. Connect the repository to the appropriate Cloudflare Pages project.
2. Select the production branch configured for the project.
3. Configure the build settings to match the repository. This site is primarily a static HTML, CSS, and JavaScript website; do not add a build command unless the project configuration requires one.
4. Configure any required environment variables, secrets, and platform bindings for the server-side API routes.
5. Deploy and verify the homepage, account flow, project enquiry, project tracking, and Apps directory.

Keep production credentials and secret values in the hosting platform's environment settings, not in source files or README examples.

## Contact

For website and project enquiries, use the contact page on the live website:

- **Website:** [https://mctofficial.pages.dev](https://mctofficial.pages.dev)
- **Contact page:** [https://mctofficial.pages.dev/contact.html](https://mctofficial.pages.dev/contact.html)
- **Email:** [mctofficialcs@hotmail.com](mailto:mctofficialcs@hotmail.com)

## Contributions and changes

This repository contains the official MCT Corporation website source.

- Keep page layouts responsive and accessible.
- Reuse shared components and existing design conventions where possible.
- Test affected pages at desktop and mobile widths.
- Avoid committing credentials, private configuration, or customer information.
- Keep changes focused and describe them clearly in commit messages.

For questions or proposed changes, contact MCT Corporation using the details above.

---

<p align="center">
  <strong>MCT CORPORATION</strong><br>
  <sub>Micro Central Technology · Established 10 January 2023</sub><br>
  <a href="https://mctofficial.pages.dev/">Visit the official website ↗</a>
</p>
