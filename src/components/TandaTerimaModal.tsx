import React from 'react';
import { PermohonanInformasi } from '../types/ppid';
import { FormulirCetakModal } from './FormulirCetakModal';

interface TandaTerimaModalProps {
  data: PermohonanInformasi;
  onClose: () => void;
  onTrack: (regNumber: string) => void;
}

export const TandaTerimaModal: React.FC<TandaTerimaModalProps> = ({ data, onClose, onTrack }) => {
  return (
    <FormulirCetakModal
      data={data}
      defaultPetugasName="Petugas Layanan Informasi PPID"
      defaultShowDisposisi={false}
      onClose={onClose}
      onTrack={onTrack}
    />
  );
};
