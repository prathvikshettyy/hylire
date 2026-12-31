import React from 'react';
import LegalPageLayout from './LegalPageLayout';

const SECTIONS = [
  {
    id: 'acceptance',
    heading: 'Acceptance of Terms',
    body: (
      <p>
        By accessing or using the Hylire Construction Management Platform, including the public
        showcase and authenticated workspace modules, you agree to comply with these Terms &amp;
        Conditions. If you do not agree, please discontinue use of the Platform.
      </p>
    )
  },
  {
    id: 'accounts-roles',
    heading: 'Accounts & Role-Based Access',
    body: (
      <ul>
        <li>
          Workspace accounts are provisioned solely by authorized <strong>Builder</strong> or{' '}
          <strong>Admin</strong> users.
        </li>
        <li>
          You are responsible for keeping your login credentials confidential and for all actions
          performed under your account.
        </li>
        <li>
          Permissions vary by role (Builder, Admin, Engineer, Contractor, Worker, and Client). You
          must not attempt to bypass access controls or access unauthorized projects.
        </li>
      </ul>
    )
  },
  {
    id: 'acceptable-use',
    heading: 'Acceptable Use',
    body: (
      <ul>
        <li>Use Hylire only for legitimate construction planning, management, and collaboration.</li>
        <li>Do not upload malicious files, unlawful content, or documents you lack rights to share.</li>
        <li>
          Do not interfere with Platform availability, reverse-engineer protected services, or
          introduce automated abuse.
        </li>
      </ul>
    )
  },
  {
    id: 'estimation-disclaimer',
    heading: 'Estimation & Engineering Disclaimer',
    body: (
      <p>
        Material quantities, BOQ schedules, and AI multi-model cost predictions produced by Hylire
        are <strong>planning and reference estimates only</strong>. Actual construction costs and
        structural requirements vary by site conditions, soil reports, local codes, vendor pricing,
        and design revisions. Always verify calculations with a licensed structural engineer,
        architect, or quantity surveyor before procurement or construction execution.
      </p>
    )
  },
  {
    id: 'content-ownership',
    heading: 'Project Data & Document Ownership',
    body: (
      <p>
        Your organization retains ownership of all project records, budgets, site logs, chat
        messages, and uploaded documents submitted to Hylire. You grant the Platform only the
        limited operational permission needed to store, display, process, and back up those records
        for your authorized team members.
      </p>
    )
  },
  {
    id: 'availability',
    heading: 'Availability & Offline Operation',
    body: (
      <p>
        Hylire provides offline-resilient browser persistence alongside optional backend services.
        We aim for consistent reliability but do not guarantee uninterrupted availability during
        maintenance, local network outages, or third-party infrastructure disruptions. Maintain
        independent backups of critical legal contracts and stamped engineering drawings.
      </p>
    )
  },
  {
    id: 'changes',
    heading: 'Changes to These Terms',
    body: (
      <p>
        We may revise these Terms &amp; Conditions periodically to reflect platform updates or
        operational requirements. Continued use of Hylire after updates are posted constitutes
        acceptance of the revised terms.
      </p>
    )
  }
];

const TermsAndConditions = () => (
  <LegalPageLayout
    eyebrow="Legal & Governance"
    title="Terms & Conditions"
    subtitle="Usage rules, role-based access obligations, project data ownership, and engineering estimation disclaimers for Hylire."
    lastUpdated="31 Dec 2026"
    sections={SECTIONS}
  />
);

export default TermsAndConditions;
