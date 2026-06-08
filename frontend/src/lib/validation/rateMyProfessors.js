export const PROFESSOR_URL_EXAMPLE = 'https://www.ratemyprofessors.com/professor/1209285';

const PROFESSOR_URL_PATTERN = /^https:\/\/www\.ratemyprofessors\.com\/professor\/\d+\/?$/;

export function isRateMyProfessorsProfessorUrl(value) {
    return PROFESSOR_URL_PATTERN.test(value.trim());
}

export function professorUrlFormatMessage() {
    return `Please use a RateMyProfessors professor URL like ${PROFESSOR_URL_EXAMPLE}`;
}
