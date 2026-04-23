import React, { useState } from 'react';
import { Text } from 'react-native';
import { FormScreenLayout } from '../../src/components/account/FormScreenLayout';
import { SectionCard } from '../../src/components/account/SectionCard';
import { InputField } from '../../src/components/account/InputField';
import { FormHelperText } from '../../src/components/account/FormHelperText';
import { PrimaryButton } from '../../src/components/sell/PrimaryButton';

export default function ContactSupportScreen() {
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = () => {
    if (!subject.trim() || !category.trim() || !description.trim()) return;
    setSubmitted(true);
  };

  return (
    <FormScreenLayout
      title="Contact Support"
      subtitle={<Text style={{ color: '#75858F' }}>Use this form for listing, payment, delivery, or account issues.</Text>}
      footer={<PrimaryButton label={submitted ? 'Submitted' : 'Submit request'} onPress={handleSubmit} disabled={submitted} />}
    >
      <SectionCard title="Support request">
        <InputField label="Subject" value={subject} onChangeText={setSubject} placeholder="Refund delay on canceled order" />
        <InputField label="Category" value={category} onChangeText={setCategory} placeholder="Payments" />
        <InputField label="Description" value={description} onChangeText={setDescription} placeholder="Tell us what happened" multiline helperText="Attach order, listing, or payment details in the description for faster help." />
        {submitted ? <FormHelperText text="Your request was submitted successfully. Support will reply in a future ticket thread." tone="success" /> : null}
      </SectionCard>
    </FormScreenLayout>
  );
}
