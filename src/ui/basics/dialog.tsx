// import { JSX } from '@solidjs/web/jsx-runtime';
// import { createEffect } from 'solid-js';

// export interface DialogProps {
//   id?: string;
//   open: boolean;
//   onClose: () => void;
//   children: JSX.Element;
// }

// export function Dialog(props: DialogProps) {
//   let ref!: HTMLDialogElement;

//   createEffect(
//     () => props.open,
//     () => {
//       if (props.open === ref.open) return;
//       if (props.open) {
//         ref.showModal();
//       } else {
//         ref.close();
//       }
//     },
//   );

//   return (
//     <dialog
//       id={props.id}
//       ref={ref}
//       open={props.open}
//       onClose={props.onClose}
//       onClick={(e) => {
//         if (e.target === ref) {
//           props.onClose();
//         }
//       }}
//     >
//       {props.children}
//     </dialog>
//   );
// }
