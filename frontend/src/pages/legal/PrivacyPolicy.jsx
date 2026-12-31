import React from 'react';
import LegalPageLayout from './LegalPageLayout';

const SECTIONS = [
  {
    id: 'overview',
    heading: 'Overview',
    body: (
      <>
        <p>
          Hylire (&ldquo;we&rdquo;, &ldquo;our&rdquo;, &ldquo;the Platform&rdquo;) is a construction
          management and cost estimation workspace for project teams, including Builders, Admins,
          Engineers, Contractors, Workers, and Clients. This Privacy Policy explains what data the
          Platform handles, how it is stored, and the controls available to you.
        </p>
      </>
    )
  },
  {
    id: 'information-collected',
    heading: 'Information We Process',
    body: (
      <>
        <p>Depending on your role and how you use Hylire, the Platform processes:</p>
        <ul>
          <li>
            <strong>Account &amp; Identity Data:</strong> Full name, email address, assigned role,
            and authentication credentials provisioned by your organization&apos;s Builder or Admin.
          </li>
          <li>
            <strong>Project &amp; Operations Data:</strong> Project names, scopes, budgets,
            recorded expenses, schedules, construction site locations, supervisor assignments, and
            task checklists.
          </li>
          <li>
            <strong>Estimation Records:</strong> Building dimensions, structural specifications,
            BOQ schedules, and saved AI multi-model estimation outputs.
          </li>
          <li>
            <strong>Documents &amp; Collaboration Data:</strong> Uploaded project files (such as
            blueprints, drawings, contracts, invoices, safety records, and site photos), activity
            updates, and project team chat messages.
          </li>
        </ul>
      </>
    )
  },
  {
    id: 'how-used',
    heading: 'How We Use Information',
    body: (
      <ul>
        <li>To authenticate users and enforce role-based access to projects, sites, and tools.</li>
        <li>To display budgets, expenditure breakdowns, site progress, and task execution views.</li>
        <li>To generate construction material and cost estimates requested by authorized users.</li>
        <li>To archive project documents and enable channel-based team collaboration.</li>
        <li>To remember interface preferences (such as theme and sidebar state) when permitted.</li>
      </ul>
    )
  },
  {
    id: 'cookies-storage',
    heading: 'Cookies & Browser Storage',
    body: (
      <>
        <p>
          Hylire uses browser storage (<code>localStorage</code> and <code>sessionStorage</code>)
          and equivalent cookie-style preferences to operate reliably:
        </p>
        <ul>
          <li>
            <strong>Essential Storage (Always Active):</strong> Session tokens, authenticated user
            profile cache, offline workspace persistence, and your saved cookie consent choice.
          </li>
          <li>
            <strong>Functional &amp; Preferences (Optional):</strong> Theme selection (Dark,
            Light, or Cream), sidebar collapse preference, and active estimator tab state.
          </li>
          <li>
            <strong>Analytics &amp; Performance (Optional):</strong> Aggregate local performance
            diagnostics used solely to evaluate page responsiveness and workflow reliability.
          </li>
        </ul>
        <p>
          You may update or withdraw optional permissions at any time using the{' '}
          <strong>Manage Cookie Preferences</strong> button on this page or in the footer.
        </p>
      </>
    )
  },
  {
    id: 'storage-security',
    heading: 'Storage & Access Controls',
    body: (
      <p>
        Account provisioning and sensitive administrative actions (such as creating user accounts
        and managing projects) are restricted by role-based access controls. In local or offline
        configurations, data is stored in your browser&apos;s storage and/or the configured backend
        database. Always sign out on shared devices and protect your login credentials.
      </p>
    )
  },
  {
    id: 'your-choices',
    heading: 'Your Rights & Choices',
    body: (
      <ul>
        <li>
          <strong>Access &amp; Correction:</strong> Review your profile details on the User Profile
          page or ask your Builder/Admin to update account information.
        </li>
        <li>
          <strong>Deletion:</strong> Authorized administrators can remove projects, estimations,
          and uploaded documents from the Platform. Clearing browser storage removes locally cached
          session and preference data.
        </li>
        <li>
          <strong>Cookie Controls:</strong> Accept all, reject optional storage, or customize
          individual categories anytime.
        </li>
      </ul>
    )
  },
  {
    id: 'policy-updates',
    heading: 'Updates to This Policy',
    body: (
      <p>
        We may update this Privacy Policy as Hylire evolves. Material changes will be reflected by
        updating the &ldquo;Last updated&rdquo; date above. For questions regarding organization
        data handling, contact your Hylire Builder or Admin.
      </p>
    )
  }
];

const PrivacyPolicy = () => (
  <LegalPageLayout
    eyebrow="Legal & Privacy"
    title="Privacy Policy"
    subtitle="How Hylire handles account data, construction workspace records, documents, and browser storage permissions."
    lastUpdated="31 Dec 2026"
    sections={SECTIONS}
  />
);

export default PrivacyPolicy;
