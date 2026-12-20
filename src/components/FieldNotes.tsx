import { useState } from 'react';
import { useUiCopy } from '../i18n/copy';
import { ExternalIcon, PlusIcon } from './Icons';
import { Reveal } from './Reveal';

export function FieldNotes() {
  const c = useUiCopy();
  const notes = c.notes.items;
  const [openId, setOpenId] = useState<string | null>(notes[0].id);

  return (
    <section id="notes" className="notes section" aria-labelledby="notes-title" tabIndex={-1}>
      <div className="container">
        <Reveal className="section__head notes__head">
          <div>
            <p className="eyebrow">
              <span className="eyebrow__index">05</span>
              <span className="eyebrow__line" aria-hidden="true" />
              <span>{c.notes.eyebrow}</span>
            </p>
            <h2 id="notes-title" className="section__title">
              {c.notes.titleLead}
              <span className="serif section__title-italic">{c.notes.titleEm}</span>
              {c.notes.titleTail}
            </h2>
          </div>
          <p className="section__lede">{c.notes.lede}</p>
        </Reveal>

        <Reveal className="notes__list" delay={80}>
          {notes.map((note) => {
            const open = openId === note.id;
            const buttonId = `note-button-${note.id}`;
            const panelId = `note-panel-${note.id}`;
            return (
              <article key={note.id} className={`note ${open ? 'is-open' : ''}`}>
                <h3 className="note__heading">
                  <button
                    id={buttonId}
                    type="button"
                    className="note__trigger"
                    aria-expanded={open}
                    aria-controls={panelId}
                    onClick={() => setOpenId(open ? null : note.id)}
                    data-cursor="link"
                  >
                    <span className="note__number mono">{note.number}</span>
                    <span className="note__label mono">{note.label}</span>
                    <span className="note__title">{note.title}</span>
                    <span className="note__icon" aria-hidden="true">
                      <PlusIcon size={22} />
                    </span>
                  </button>
                </h3>
                <div
                  id={panelId}
                  className="note__panel"
                  role="region"
                  aria-labelledby={buttonId}
                  aria-hidden={!open}
                >
                  <div className="note__panel-inner">
                    <div className="note__body">
                      {note.paragraphs.map((paragraph, index) => (
                        <p key={index}>{paragraph}</p>
                      ))}
                    </div>
                    <span className="note__aside-mark mono" aria-hidden="true">
                      {c.notes.workingNote} / {note.number}
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </Reveal>

        <div className="notes__meta">
          <Reveal className="release-log" delay={120}>
            <div className="notes__meta-head">
              <h3 className="notes__meta-title mono">{c.notes.release.label}</h3>
              <span className="notes__meta-hint mono">{c.notes.release.hint}</span>
            </div>
            <ol className="release-log__list">
              {c.notes.release.items.map((item) => (
                <li key={item.version} className={`release-log__item ${item.current ? 'is-current' : ''}`}>
                  <div className="release-log__top">
                    <span className="release-log__version mono">{item.version}</span>
                    <span className="release-log__date mono">{item.date}</span>
                    {item.current ? <span className="release-log__current mono">{c.notes.release.current}</span> : null}
                  </div>
                  <strong className="release-log__title">{item.title}</strong>
                  <p>{item.note}</p>
                </li>
              ))}
            </ol>
          </Reveal>

          <Reveal className="earlier-traces" delay={160}>
            <div className="notes__meta-head">
              <h3 className="notes__meta-title mono">{c.notes.traces.label}</h3>
              <span className="notes__meta-hint mono">{c.notes.traces.hint}</span>
            </div>
            <ul className="earlier-traces__list">
              {c.notes.traces.items.map((item) => (
                <li key={item.href}>
                  <a href={item.href} target="_blank" rel="noopener noreferrer" data-cursor="link">
                    <span className="earlier-traces__label">{item.label}</span>
                    <ExternalIcon size={13} />
                  </a>
                  <p>{item.note}</p>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
