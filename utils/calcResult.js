const calcResult = (subjects) => {
  const safeSubjects = Array.isArray(subjects) ? subjects : [];

  const totalMax = safeSubjects.reduce((sum, s) => sum + Number(s.maxMarks || 0), 0);
  const totalMarks = safeSubjects.reduce((sum, s) => sum + Number(s.marks || 0), 0);

  const percentage = totalMax > 0 ? (totalMarks / totalMax) * 100 : 0;

  const anyFail = safeSubjects.some(
    (s) => Number(s.marks || 0) < Math.ceil(Number(s.maxMarks || 0) * 0.33)
  );

  const status = anyFail ? 'FAIL' : 'PASS';

  let division = 'THIRD';
  if (percentage >= 60) division = 'FIRST';
  else if (percentage >= 45) division = 'SECOND';

  if (status === 'FAIL') division = 'N/A';

  return {
    totalMarks,
    percentage: Math.round(percentage * 100) / 100,
    division,
    status,
  };
};

module.exports = { calcResult };
