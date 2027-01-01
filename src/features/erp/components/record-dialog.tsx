'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { toast } from 'sonner';
import type * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog';
import { FieldGroup } from '@/components/ui/field';
import { useAppForm } from '@/lib/form';
import { erpMutations, erpQueries } from '../api/queries';
import type { Resource } from '../api/types';

export interface FieldConfig {
  name: string;
  label: string;
  type: 'text' | 'number' | 'date' | 'select';
  options?: { value: string; label: string; group?: string }[];
  /** Name of an earlier select: only options whose `group` equals its value are offered. */
  dependsOn?: string;
}

type Values = Record<string, unknown>;

export interface RecordDialogProps {
  resource: Exclude<Resource, 'pesanan'> | 'pesanan';
  id?: number;
  title: string;
  fields: FieldConfig[];
  schema: z.ZodType;
  defaultValues: Values;
}

export function RecordDialog(props: RecordDialogProps) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button
            variant={props.id === undefined ? 'default' : 'ghost'}
            size={props.id === undefined ? 'default' : 'sm'}
          />
        }
      >
        {props.id === undefined ? props.title : 'Ubah'}
      </DialogTrigger>
      <DialogContent className='max-h-[90dvh] overflow-y-auto'>
        <DialogHeader>
          <DialogTitle>{props.title}</DialogTitle>
        </DialogHeader>
        {/* mounted only while open, so it always starts from the current row */}
        <RecordForm {...props} onDone={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}

function RecordForm({
  resource,
  id,
  fields,
  schema,
  defaultValues,
  onDone
}: RecordDialogProps & { onDone: () => void }) {
  const queryClient = useQueryClient();
  const save = useMutation({
    ...erpMutations.save(resource, id),
    onSuccess: () => {
      toast.success('Tersimpan');
      onDone();
    },
    onError: (error) => toast.error(error.message),
    onSettled: () => queryClient.invalidateQueries({ queryKey: erpQueries.all() })
  });
  const form = useAppForm({
    defaultValues,
    validators: { onSubmit: schema as z.ZodType<Values, Values> },
    // send raw input; the route handler parses it with the same schema
    onSubmit: ({ value }) => save.mutateAsync(value).catch(() => {})
  });

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        void form.handleSubmit();
      }}
    >
      <FieldGroup>
        {fields.map((f) => (
          <form.AppField
            key={f.name}
            name={f.name}
            listeners={{
              // the old choice may not belong to the new group
              onChange: () => {
                for (const d of fields) {
                  if (d.dependsOn === f.name) form.setFieldValue(d.name, '');
                }
              }
            }}
          >
            {(field) =>
              f.type === 'select' ? (
                <form.Subscribe selector={(state) => f.dependsOn && state.values[f.dependsOn]}>
                  {(group) => (
                    <field.SelectField
                      label={f.label}
                      options={(f.options ?? []).filter((o) => !f.dependsOn || o.group === group)}
                      placeholder={f.dependsOn && !group ? `Pilih ${f.dependsOn} dulu` : 'Pilih'}
                    />
                  )}
                </form.Subscribe>
              ) : (
                <field.TextField label={f.label} type={f.type} />
              )
            }
          </form.AppField>
        ))}
        <form.AppForm>
          <form.SubmitButton>Simpan</form.SubmitButton>
        </form.AppForm>
      </FieldGroup>
    </form>
  );
}
