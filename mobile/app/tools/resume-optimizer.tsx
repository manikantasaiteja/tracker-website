import ToolScreen from '../../components/ToolScreen';

export default function ResumeOptimizerScreen() {
  return (
    <ToolScreen
      title="Resume Optimizer"
      description="Get AI suggestions to improve your resume"
      icon="📄"
      aiType="resume-optimizer"
      fields={[
        {
          key: 'resume',
          label: 'Your Resume',
          placeholder: 'Paste your resume text here…',
          multiline: true,
          lines: 8,
        },
        {
          key: 'targetRole',
          label: 'Target Role',
          placeholder: 'e.g. Senior Frontend Engineer',
        },
      ]}
      buildPrompt={(v) =>
        `Review the following resume for a ${v.targetRole} position. Provide specific suggestions to improve it: better action verbs, quantifiable achievements, formatting tips, and any missing sections.\n\nRESUME:\n${v.resume}`
      }
    />
  );
}
