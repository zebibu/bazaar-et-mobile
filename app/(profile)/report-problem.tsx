import React, { useState } from 'react';
import { Text } from 'react-native';
import { FormScreenLayout } from '../../src/components/account/FormScreenLayout';
import { SectionCard } from '../../src/components/account/SectionCard';
import { InputField } from '../../src/components/account/InputField';
import { FormHelperText } from '../../src/components/account/FormHelperText';
import { PrimaryButton } from '../../src/components/sell/PrimaryButton';

export default function ReportProblemScreen() {
  const [issueType, setIssueType] = useState('');
  const [reference, setReference] = useState('');
  const [description, setDescription] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = () => {
    if (!issueType.trim() || !description.trim()) return;
    setSubmitted(true);
  };

  return (
    <FormScreenLayout
      title="Report a Problem"
      subtitle={<Text style={{ color: '#75858F' }}>Choose the issue clearly so Bazaar can route it to the right support team.</Text>}
      footer={<PrimaryButton label={submitted ? 'Reported' : 'Submit report'} onPress={handleSubmit} disabled={submitted} />}
    >
      <SectionCard title="Issue report">
        <InputField label="Issue type" value={issueType} onChangeText={setIssueType} placeholder="Order-related / payment-related / listing-related / account-related" />
        <InputField label="Related order or listing id (optional)" value={reference} onChangeText={setReference} placeholder="order-1002" />
        <InputField label="Describe the issue" value={description} onChangeText={setDescription} placeholder="Explain what happened in detail" multiline helperText="Avoid sharing OTP codes or card PINs in your report." />
        {submitted ? <FormHelperText text="Your problem report has been received and added to your support history." tone="success" /> : null}
      </SectionCard>
    </FormScreenLayout>
  );
}
