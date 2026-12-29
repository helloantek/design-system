import { useId, type CSSProperties, type Ref, type SVGAttributes } from 'react';
import { fileIconFor, type FileIconVariant } from '@helloantek/ds-core';
import { FILE_ICONS } from './icons';
import { withRef } from '../internal/withRef';

export { fileIconFor };
export type { FileIconVariant };

// Styles live in @helloantek/ds-css (classes ds-file-icon*); this component draws Figma's File Icons as inline SVG.

const DRAW: Record<FileIconVariant, string> = {
  archive: 'Archive',
  file: 'File',
  document: 'Document',
  spreadsheet: 'Spreadsheet',
  presentation: 'Presentation',
  pdf: 'PDF',
  video: 'Video',
  music: 'Music',
  image: 'Image',
};

export interface FileIconProps extends Omit<SVGAttributes<SVGSVGElement>, 'children'> {
  ref?: Ref<SVGSVGElement>;
  /** Figma "Variant" (default `file`). */
  variant?: FileIconVariant;
  /** Width and height (default 24 px; the demos use 16, 20, 24, 32 and 40). A number is pixels. */
  size?: number | string;
  /** Names the icon for assistive technology; without it the icon is decorative. */
  title?: string;
}

/** Figma "File Icons": a file's type as a small illustration. */
export const FileIcon = withRef(function FileIcon({ variant = 'file', size, title, className, style, ...rest }: FileIconProps) {
  const id = useId().replace(/:/g, '');
  const sizeStyle = size != null ? ({ '--file-icon-size': typeof size === 'number' ? `${size}px` : size } as CSSProperties) : undefined;
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...rest}
      className={['ds-file-icon', className].filter(Boolean).join(' ')}
      style={{ ...sizeStyle, ...style }}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      {FILE_ICONS[DRAW[variant]](`file-icon-${id}`)}
    </svg>
  );
});
