import { WorksheetGuide, guideMetadata, type GuideProps } from '@/components/worksheet-guide';

const path = 'school-readiness-activities';
export function generateMetadata(props: GuideProps) {
  return guideMetadata(props, path);
}

export default function Page(props: GuideProps) {
  return <WorksheetGuide {...props} path={path}/>;
}
