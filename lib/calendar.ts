import { NepaliDate, monthName } from 'nepdate-core';
import { info as patroInfo } from 'nepdate-patro';

export type Language = 'en' | 'ne';
export type CalendarCell = {
  day: number;
  outside: boolean;
  today: boolean;
  weekend: boolean;
  weekday?: number;
};

export const PATRO_COVERAGE = {
  start: '2077-01-01',
  tithiEnd: '2083-12-30',
  eventsEnd: '2084-08-20',
} as const;

const pad = (value: number) => String(value).padStart(2, '0');

export function toNepaliDigits(value: number | string): string {
  return String(value).replace(/[0-9]/g, (digit) => '०१२३४५६७८९'[Number(digit)]);
}

export function getBsDate(year: number, month: number, day: number): NepaliDate {
  return NepaliDate.of(year, month, day);
}

export function getTodayBs(): NepaliDate {
  return NepaliDate.today('Asia/Kathmandu');
}

export function bsToAdIso(date: NepaliDate): string {
  const gregorian = date.toGregorian();
  return `${gregorian.year}-${pad(gregorian.month)}-${pad(gregorian.day)}`;
}

export function adToBs(isoDate: string): NepaliDate {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) throw new Error('Enter a valid Gregorian date.');
  const [, yearText, monthText, dayText] = match;
  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);
  const check = new Date(Date.UTC(year, month - 1, day));
  if (check.getUTCFullYear() !== year || check.getUTCMonth() !== month - 1 || check.getUTCDate() !== day) {
    throw new Error('Enter a valid Gregorian date.');
  }
  return NepaliDate.fromGregorian({ year, month, day });
}

export function getMonthName(month: number, language: Language): string {
  return monthName(month, language);
}

export function formatGregorian(isoDate: string, language: Language = 'en'): string {
  const [year, month, day] = isoDate.split('-').map(Number);
  return new Intl.DateTimeFormat(language === 'ne' ? 'ne-NP-u-nu-deva' : 'en-US', {
    month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC',
  }).format(new Date(Date.UTC(year, month - 1, day)));
}

export function getMonthGrid(year: number, month: number): CalendarCell[][] {
  const first = getBsDate(year, month, 1);
  const length = first.monthLength;
  const offset = first.weekday;
  const today = getTodayBs();
  const count = Math.ceil((offset + length) / 7) * 7;
  const cells: CalendarCell[] = Array.from({ length: count }, (_, index) => {
    const day = index - offset + 1;
    if (day < 1 || day > length) {
      return { day: 0, outside: true, today: false, weekend: index % 7 === 0 || index % 7 === 6 };
    }
    const date = getBsDate(year, month, day);
    return {
      day,
      outside: false,
      today: date.equals(today),
      weekend: date.weekday === 0 || date.weekday === 6,
      weekday: date.weekday,
    };
  });
  return Array.from({ length: count / 7 }, (_, index) => cells.slice(index * 7, index * 7 + 7));
}

export function getPatroDay(year: number, month: number, day: number) {
  return patroInfo(getBsDate(year, month, day));
}


type CalendarEvent = {
  en: string;
  ne?: string;
};

type PatroYearEvent = {
  key: string;
  date: string;
  nepaliDate: string;
  events: CalendarEvent[];
  isPublicHoliday: boolean;
  tithi: ReturnType<typeof patroInfo>['tithi'];
};

export function getPatroYearEvents(year: number): PatroYearEvent[] {
  const events: PatroYearEvent[] = [];

  for (let month = 1; month <= 12; month += 1) {
    let monthLength: number;

    try {
      monthLength = getBsDate(year, month, 1).monthLength;
    } catch {
      continue;
    }

    for (let day = 1; day <= monthLength; day += 1) {
      try {
        const date = getBsDate(year, month, day);
        const key = date.toJSON();

        if (
          key < PATRO_COVERAGE.start ||
          key > PATRO_COVERAGE.eventsEnd
        ) {
          continue;
        }

        const info = patroInfo(date);

        if (
          info.events.length > 0 ||
          info.isPublicHoliday ||
          info.tithi
        ) {
          events.push({
            key,
            date: date.long({
              lang: 'en',
              weekday: true,
            }),
            nepaliDate: date.long({
              lang: 'ne',
              weekday: true,
            }),
            events: info.events.map((event) => {
              const localizedEvent = event as typeof event & { ne?: string };
              return {
                en: event.en,
                ...(localizedEvent.ne ? { ne: localizedEvent.ne } : {}),
              };
            }),
            isPublicHoliday: info.isPublicHoliday,
            tithi: info.tithi,
          });
        }
      } catch {
        // Skip an invalid or unsupported calendar date.
        continue;
      }
    }
  }

  return events;
}

export { NepaliDate };
