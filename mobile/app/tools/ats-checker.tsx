import ToolScreen from '../../components/ToolScreen';

export default function ATSCheckerScreen() {
  return (
    <ToolScreen
      title="ATS Checker"
      description="Score your resume against a job description"
      icon="🎯"
      aiType="ats-checker"
      fields={[
        {
          key: 'resume',
          label: 'Your Resume',
          placeholder: 'Paste your resume text here…',
          multiline: true,
          lines: 8,
        },
        {
          key: 'jobDescription',
          label: 'Job Description',
          placeholder: 'Paste the job description here…',
          multiline: true,
          lines: 8,
        },
      ]}
      buildPrompt={(v) =>
        `Analyze the following resume against this job description and provide an ATS compatibility score out of 100, list missing keywords, and give specific improvement suggestions.\n\nRESUME:\n${v.resume}\n\nJOB DESCRIPTION:\n${v.jobDescription}`
      }
    />
  );
}
