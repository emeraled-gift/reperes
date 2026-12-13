import { useEffect } from 'react';
import { Accordion } from '@base-ui/react/accordion';
import { Tabs } from '@base-ui/react/tabs';
import { ChevronDown, Download, Printer } from 'lucide-react';
import type { Dictionary } from '../lib/i18n';

export type OutilsCopy = Dictionary['outils'];

export interface WorkshopView {
  title: string;
  durationMinutes: number;
  objectives: string[];
  materials: string[];
  phases: { minutes: number; title: string; detail: string }[];
  notes: string[];
}

interface Props {
  copy: OutilsCopy;
  workshop: WorkshopView;
}

function minutesLabel(template: string, minutes: number): string {
  return template.split('{minutes}').join(String(minutes));
}

export default function ToolsPanel({ copy, workshop }: Props) {
  const sections = copy.sections;

  useEffect(() => {
    document.documentElement.dataset.enhanced = 'true';
  }, []);

  return (
    <div className="toolkit">
      <Accordion.Root
        className="tool-accordion"
        multiple
        defaultValue={[]}
        aria-label={copy.accordionLabel}
      >
        <Accordion.Item className="tool-item" value="atelier">
          <Accordion.Header className="tool-header" render={<h2 />}>
            <Accordion.Trigger className="tool-trigger group">
              <span className="tool-trigger-copy">
                <span className="tool-title">{sections.atelier.title}</span>
                <span className="tool-summary">{sections.atelier.summary}</span>
              </span>
              <ChevronDown className="tool-chevron" size={22} strokeWidth={1.8} aria-hidden="true" />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Panel className="tool-panel">
            <div className="tool-content">
              <h3 className="workshop-title">{workshop.title}</h3>
              <p className="workshop-duration">
                {minutesLabel(copy.workshop.totalDuration, workshop.durationMinutes)}
              </p>

              <h4>{copy.workshop.objectives}</h4>
              <ul className="tool-list">
                {workshop.objectives.map((objective) => (
                  <li key={objective}>{objective}</li>
                ))}
              </ul>

              <h4>{copy.workshop.materials}</h4>
              <ul className="tool-list">
                {workshop.materials.map((material) => (
                  <li key={material}>{material}</li>
                ))}
              </ul>

              <h4>{copy.workshop.runSheet}</h4>
              <ol className="workshop-phases">
                {workshop.phases.map((phase) => (
                  <li key={`${phase.minutes}-${phase.title}`}>
                    <div className="phase-head">
                      <span className="phase-time">
                        {minutesLabel(copy.workshop.duration, phase.minutes)}
                      </span>
                      <span className="phase-title">{phase.title}</span>
                    </div>
                    <p>{phase.detail}</p>
                  </li>
                ))}
              </ol>

              <h4>{copy.workshop.facilitation}</h4>
              <ul className="tool-list">
                {workshop.notes.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>

              <div className="tool-links">
                <a className="btn btn-ghost" href="/print/atelier/">
                  <Printer size={18} strokeWidth={1.8} aria-hidden="true" />
                  <span>{copy.workshop.print}</span>
                </a>
                <a className="btn btn-ghost" href="/pdf/deroulement-atelier.pdf" download>
                  <Download size={18} strokeWidth={1.8} aria-hidden="true" />
                  <span>{copy.downloadPdf}</span>
                </a>
              </div>
            </div>
          </Accordion.Panel>
        </Accordion.Item>

        <Accordion.Item className="tool-item" value="grille">
          <Accordion.Header className="tool-header" render={<h2 />}>
            <Accordion.Trigger className="tool-trigger group">
              <span className="tool-trigger-copy">
                <span className="tool-title">{sections.grille.title}</span>
                <span className="tool-summary">{sections.grille.summary}</span>
              </span>
              <ChevronDown className="tool-chevron" size={22} strokeWidth={1.8} aria-hidden="true" />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Panel className="tool-panel">
            <div className="tool-content">
              <div className="table-scroll">
                <table className="tool-table">
                  <caption>{sections.grille.tableCaption}</caption>
                  <thead>
                    <tr>
                      <th scope="col">{sections.grille.columns.name}</th>
                      <th scope="col">{sections.grille.columns.for}</th>
                      <th scope="col">{sections.grille.columns.contact}</th>
                      <th scope="col">{sections.grille.columns.how}</th>
                      <th scope="col">{sections.grille.columns.notes}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[0, 1, 2, 3].map((row) => (
                      <tr key={row}>
                        {[0, 1, 2, 3, 4].map((cell) => (
                          <td key={cell}>{sections.grille.empty}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="tool-links">
                <a className="btn btn-ghost" href="/print/grille/">
                  <Printer size={18} strokeWidth={1.8} aria-hidden="true" />
                  <span>{sections.grille.printLink}</span>
                </a>
                <a className="btn btn-ghost" href="/pdf/grille-referencement.pdf" download>
                  <Download size={18} strokeWidth={1.8} aria-hidden="true" />
                  <span>{copy.downloadPdf}</span>
                </a>
              </div>
            </div>
          </Accordion.Panel>
        </Accordion.Item>

        <Accordion.Item className="tool-item" value="consent">
          <Accordion.Header className="tool-header" render={<h2 />}>
            <Accordion.Trigger className="tool-trigger group">
              <span className="tool-trigger-copy">
                <span className="tool-title">{sections.consent.title}</span>
                <span className="tool-summary">{sections.consent.summary}</span>
              </span>
              <ChevronDown className="tool-chevron" size={22} strokeWidth={1.8} aria-hidden="true" />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Panel className="tool-panel">
            <div className="tool-content">
              {[sections.consent.template1, sections.consent.template2].map((template) => (
                <div className="consent-template" key={template.title}>
                  <h3>{template.title}</h3>
                  <ol>
                    {template.lines.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ol>
                  <div className="consent-sign">
                    <span>{sections.consent.signature}</span>
                    <span>{sections.consent.date}</span>
                  </div>
                </div>
              ))}

              <div className="tool-links">
                <a className="btn btn-ghost" href="/print/consentement/">
                  <Printer size={18} strokeWidth={1.8} aria-hidden="true" />
                  <span>{sections.consent.printLink}</span>
                </a>
                <a className="btn btn-ghost" href="/pdf/modeles-consentement.pdf" download>
                  <Download size={18} strokeWidth={1.8} aria-hidden="true" />
                  <span>{copy.downloadPdf}</span>
                </a>
              </div>
            </div>
          </Accordion.Panel>
        </Accordion.Item>

        <Accordion.Item className="tool-item" value="fiches">
          <Accordion.Header className="tool-header" render={<h2 />}>
            <Accordion.Trigger className="tool-trigger group">
              <span className="tool-trigger-copy">
                <span className="tool-title">{sections.fiches.title}</span>
                <span className="tool-summary">{sections.fiches.summary}</span>
              </span>
              <ChevronDown className="tool-chevron" size={22} strokeWidth={1.8} aria-hidden="true" />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Panel className="tool-panel">
            <div className="tool-content">
              <Tabs.Root defaultValue="cartes" className="tool-tabs">
                <Tabs.List className="tool-tab-list" aria-label={sections.fiches.tabsLabel}>
                  <Tabs.Tab className="tool-tab" value="cartes">
                    {sections.fiches.tabs.cartes}
                  </Tabs.Tab>
                  <Tabs.Tab className="tool-tab" value="grille">
                    {sections.fiches.tabs.grille}
                  </Tabs.Tab>
                  <Tabs.Tab className="tool-tab" value="consent">
                    {sections.fiches.tabs.consent}
                  </Tabs.Tab>
                </Tabs.List>
                <Tabs.Panel className="tool-tab-panel" value="cartes">
                  <p>{sections.fiches.cartesBody}</p>
                  <div className="tool-links">
                    <a className="btn btn-ghost" href="/print/cartes/">
                      <Printer size={18} strokeWidth={1.8} aria-hidden="true" />
                      <span>{sections.fiches.cartesLink}</span>
                    </a>
                    <a className="btn btn-ghost" href="/pdf/cartes-poche.pdf" download>
                      <Download size={18} strokeWidth={1.8} aria-hidden="true" />
                      <span>{copy.downloadPdf}</span>
                    </a>
                  </div>
                </Tabs.Panel>
                <Tabs.Panel className="tool-tab-panel" value="grille">
                  <p>{sections.fiches.grilleBody}</p>
                  <div className="tool-links">
                    <a className="btn btn-ghost" href="/print/grille/">
                      <Printer size={18} strokeWidth={1.8} aria-hidden="true" />
                      <span>{sections.fiches.grilleLink}</span>
                    </a>
                    <a className="btn btn-ghost" href="/pdf/grille-referencement.pdf" download>
                      <Download size={18} strokeWidth={1.8} aria-hidden="true" />
                      <span>{copy.downloadPdf}</span>
                    </a>
                  </div>
                </Tabs.Panel>
                <Tabs.Panel className="tool-tab-panel" value="consent">
                  <p>{sections.fiches.consentBody}</p>
                  <div className="tool-links">
                    <a className="btn btn-ghost" href="/print/consentement/">
                      <Printer size={18} strokeWidth={1.8} aria-hidden="true" />
                      <span>{sections.fiches.consentLink}</span>
                    </a>
                    <a className="btn btn-ghost" href="/pdf/modeles-consentement.pdf" download>
                      <Download size={18} strokeWidth={1.8} aria-hidden="true" />
                      <span>{copy.downloadPdf}</span>
                    </a>
                  </div>
                </Tabs.Panel>
              </Tabs.Root>
            </div>
          </Accordion.Panel>
        </Accordion.Item>

        <Accordion.Item className="tool-item" value="recherche">
          <Accordion.Header className="tool-header" render={<h2 />}>
            <Accordion.Trigger className="tool-trigger group">
              <span className="tool-trigger-copy">
                <span className="tool-title">{sections.recherche.title}</span>
                <span className="tool-summary">{sections.recherche.summary}</span>
              </span>
              <ChevronDown className="tool-chevron" size={22} strokeWidth={1.8} aria-hidden="true" />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Panel className="tool-panel">
            <div className="tool-content research-copy">
              <p>{sections.recherche.p1}</p>
              <p>{sections.recherche.p2}</p>
              <p>{sections.recherche.p3}</p>
              <h4>{sections.recherche.sources}</h4>
              <ul className="tool-list">
                <li>{sections.recherche.sourceItem}</li>
                <li>{sections.recherche.sourceItem}</li>
              </ul>
            </div>
          </Accordion.Panel>
        </Accordion.Item>
      </Accordion.Root>
    </div>
  );
}
