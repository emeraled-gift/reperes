/** Builds an .ics file on the device. No network request, no upload. */
function escapeIcs(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

function utcStamp(date = new Date()): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  return (
    `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(date.getUTCDate())}` +
    `T${pad(date.getUTCHours())}${pad(date.getUTCMinutes())}${pad(date.getUTCSeconds())}Z`
  );
}

export function initCalendar(): void {
  const button = document.querySelector<HTMLButtonElement>('[data-calendar]');
  const status = document.querySelector<HTMLElement>('[data-calendar-status]');
  if (!button) return;

  button.addEventListener('click', () => {
    const title = button.dataset.eventTitle;
    const date = button.dataset.eventDate;
    const from = button.dataset.eventFrom;
    const to = button.dataset.eventTo;
    const place = button.dataset.eventPlace;
    const description = button.dataset.eventDescription;

    if (!title || !date || !from || !to) {
      if (status) status.textContent = button.dataset.errorLabel ?? '';
      return;
    }

    const start = `${date.replace(/-/g, '')}T${from.replace(':', '')}00`;
    const end = `${date.replace(/-/g, '')}T${to.replace(':', '')}00`;
    const uid =
      typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? `${crypto.randomUUID()}@reperes.local`
        : `${Date.now()}@reperes.local`;

    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Reperes//Groupe de soutien//FR',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'X-WR-TIMEZONE:America/Toronto',
      'BEGIN:VEVENT',
      `UID:${uid}`,
      `DTSTAMP:${utcStamp()}`,
      `DTSTART;TZID=America/Toronto:${start}`,
      `DTEND;TZID=America/Toronto:${end}`,
      `SUMMARY:${escapeIcs(title)}`,
      ...(place ? [`LOCATION:${escapeIcs(place)}`] : []),
      ...(description ? [`DESCRIPTION:${escapeIcs(description)}`] : []),
      'END:VEVENT',
      'END:VCALENDAR',
    ];

    try {
      const blob = new Blob([lines.join('\r\n')], {
        type: 'text/calendar;charset=utf-8',
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'reperes-groupe.ics';
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      if (status) status.textContent = button.dataset.readyLabel ?? '';
    } catch {
      if (status) status.textContent = button.dataset.errorLabel ?? '';
    }
  });
}
