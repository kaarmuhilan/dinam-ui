import { Button, ToastProvider, useToast } from '../index';
function ShareToast() {
  const toast = useToast();
  return <Button onClick={() => toast.show({ message: 'Invite created · Share it on WhatsApp', action: <a href="https://wa.me/919876543210" target="_blank" rel="noreferrer">Share on WhatsApp</a> })}>Show share action</Button>;
}
export const WithAction = () => <ToastProvider><ShareToast /></ToastProvider>;
