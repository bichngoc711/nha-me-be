import FamilyConnectScreen from './FamilyConnectScreen';

type Props = { onConnect?: () => void };
export default function FamilyWaitingScreen(_props: Props) {
  return <FamilyConnectScreen onDone={() => {}} />;
}