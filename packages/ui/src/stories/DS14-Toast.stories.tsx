import { Button, ToastProvider, useToast } from '../index';

function ShareToast() {
  const toast = useToast();
  return <Button onClick={() => toast.show({ message: 'Invite created · Share it on WhatsApp', action: <a className="ui-toast-action" href="https://wa.me/919876543210" target="_blank" rel="noreferrer">Share</a> })}>Show share action</Button>;
}
export const WithAction = () => <ToastProvider><ShareToast /></ToastProvider>;

function Tones() {
  const toast = useToast();
  return (
    <div style={{ display: 'grid', gap: 8, maxWidth: 320 }}>
      <Button onClick={() => toast.show({ tone: 'positive', message: 'Payment recorded', description: '₹25,000 from Divya & Karthik · booking is now Paid' })}>Positive</Button>
      <Button onClick={() => toast.show({ tone: 'negative', message: 'Couldn’t send on WhatsApp', description: 'The number looks wrong. Check it and try again.' })}>Negative</Button>
      <Button onClick={() => toast.show({ tone: 'info', message: 'Quote viewed', description: 'Arun Kumar opened Wedding Gold just now.' })}>Info</Button>
      <Button onClick={() => toast.show({ tone: 'warning', message: 'Balance due in 2 days', description: 'Divya & Karthik · ₹25,000 left on the booking.' })}>Warning</Button>
      <Button onClick={() => toast.show({ tone: 'info', message: 'Canvas print deleted', undo: () => undefined })}>Undo</Button>
    </div>
  );
}
export const AllTones = () => <ToastProvider><Tones /></ToastProvider>;
