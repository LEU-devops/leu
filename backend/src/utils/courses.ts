export const MAX_COURSE_LENGTH = 60;

/** Courses are stored without "Engenharia": "Engenharia de Alimentos", "Eng. Alimentos" → "Alimentos". */
export function normalizeCourse(value: string): string {
    return value
        .trim()
        .replace(/\s+/g, " ")
        .replace(/^(engenharia|eng\.?) (de |da |do )?/i, "");
}
