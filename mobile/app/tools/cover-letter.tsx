import ToolScreen from '../../components/ToolScreen';

export default function CoverLetterScreen() {
  return (
    <ToolScreen
      title="Cover Letter"
      description="Generate a tailored cover letter"
      icon="✉️"
      aiType="cover-letter"
      fields={[
        {
          key: 'fullName',
          label: 'Your Full Name',
          placeholder: 'e.g. John Smith',
        },
        {
          key: 'company',
          label: 'Company Name',
          placeholder: 'e.g. Google',
        },
        {
          key: 'position',
          label: 'Position',
          placeholder: 'e.g. Software Engineer',
        },
        {
          key: 'resume',
          label: 'Your Resume / Experience',
          placeholder: 'Paste relevant experience or resume text…',
          multiline: true,
          lines: 6,
        },
        {
          key: 'jobDescription',
          label: 'Job Description',
          placeholder: 'Paste the job description here…',
          multiline: true,
          lines: 6,
        },
      ]}
      buildPrompt={(v) =>
        `Write a professional cover letter for ${v.fullName} applying for the ${v.position} role at ${v.company}. Use the resume/experience and job description below. The letter should be concise, compelling, and fit on one page.\n\nRESUME/EXPERIENCE:\n${v.resume}\n\nJOB DESCRIPTION:\n${v.jobDescription}`
      }
    />
  );
}
