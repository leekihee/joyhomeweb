export const formatSchedule = (days, start, end) => {
    if (!days || days.length === 0) return 'No Schedule';
    return `${days.join('/')} ${start} - ${end}`;
};
