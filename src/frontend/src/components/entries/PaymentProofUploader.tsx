import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useSubmitPaymentProof } from '../../hooks/useQueries';
import { ExternalBlob } from '../../backend';
import { toast } from 'sonner';
import { Upload, CheckCircle } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

interface PaymentProofUploaderProps {
  entryId: bigint;
  expectedAmount: bigint;
}

export default function PaymentProofUploader({ entryId, expectedAmount }: PaymentProofUploaderProps) {
  const [file, setFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const submitProof = useSubmitPaymentProof();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = async () => {
    if (!file) {
      toast.error('Please select a payment screenshot');
      return;
    }

    try {
      setIsUploading(true);
      const arrayBuffer = await file.arrayBuffer();
      const uint8Array = new Uint8Array(arrayBuffer);
      
      const blob = ExternalBlob.fromBytes(uint8Array).withUploadProgress((percentage) => {
        setUploadProgress(percentage);
      });

      await submitProof.mutateAsync({
        entryID: entryId,
        paymentProof: blob,
      });

      setSubmitted(true);
      toast.success('Payment proof submitted successfully!');
    } catch (error) {
      console.error('Failed to submit payment proof:', error);
      toast.error('Failed to submit payment proof');
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  if (submitted) {
    return (
      <Card className="border-primary/50 bg-primary/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-primary">
            <CheckCircle className="h-5 w-5" />
            Payment Proof Submitted
          </CardTitle>
          <CardDescription>
            Your payment is pending admin verification
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            You will be notified once your payment is verified. Room credentials will be revealed after verification.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Upload className="h-5 w-5" />
          Submit Payment Proof
        </CardTitle>
        <CardDescription>
          Upload your payment screenshot (₹{expectedAmount.toString()})
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="payment-proof">Payment Screenshot</Label>
          <Input
            id="payment-proof"
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            disabled={isUploading}
          />
        </div>

        {isUploading && uploadProgress > 0 && (
          <div className="space-y-2">
            <Progress value={uploadProgress} />
            <p className="text-sm text-muted-foreground text-center">
              Uploading... {uploadProgress}%
            </p>
          </div>
        )}

        <Button 
          onClick={handleSubmit} 
          disabled={!file || isUploading}
          className="w-full"
        >
          {isUploading ? 'Uploading...' : 'Submit Payment Proof'}
        </Button>
      </CardContent>
    </Card>
  );
}
