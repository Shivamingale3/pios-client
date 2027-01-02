import filmsEnd from '../../assets/suudo/films-end.mp4';
import filmsRound from '../../assets/suudo/films-round.mp4';
import filmsStart from '../../assets/suudo/films-start.mp4';
import { type SuudoClip } from '@/types/suudo';

/** Digging for films in a crate, while films load. */
export const diggingForFilms: SuudoClip = {
  sources: { start: filmsStart, roundA: filmsRound, roundB: filmsRound, end: filmsEnd },
  lengths: { start: 1300, roundA: 4400, roundB: 4400, end: 1767 },
  width: 320,
  height: 432,
  shadow: { x: 160, y: 404, halfWidth: 144, halfHeight: 19 },
};
