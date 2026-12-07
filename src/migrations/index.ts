import * as migration_20261205_192704_initial from './20261205_192704_initial';
import * as migration_20261205_200052_homepage from './20261205_200052_homepage';
import * as migration_20261205_204241_card_media from './20261205_204241_card_media';
import * as migration_20261206_201321_case_studies from './20261206_201321_case_studies';
import * as migration_20261206_204158_qlo_sections from './20261206_204158_qlo_sections';
import * as migration_20261206_205029_qlo_challenges from './20261206_205029_qlo_challenges';
import * as migration_20261206_205732_feltspace_editorial from './20261206_205732_feltspace_editorial';
import * as migration_20261207_014917_remaining_case_studies from './20261207_014917_remaining_case_studies';

export const migrations = [
  {
    up: migration_20261205_192704_initial.up,
    down: migration_20261205_192704_initial.down,
    name: '20261205_192704_initial',
  },
  {
    up: migration_20261205_200052_homepage.up,
    down: migration_20261205_200052_homepage.down,
    name: '20261205_200052_homepage',
  },
  {
    up: migration_20261205_204241_card_media.up,
    down: migration_20261205_204241_card_media.down,
    name: '20261205_204241_card_media',
  },
  {
    up: migration_20261206_201321_case_studies.up,
    down: migration_20261206_201321_case_studies.down,
    name: '20261206_201321_case_studies',
  },
  {
    up: migration_20261206_204158_qlo_sections.up,
    down: migration_20261206_204158_qlo_sections.down,
    name: '20261206_204158_qlo_sections',
  },
  {
    up: migration_20261206_205029_qlo_challenges.up,
    down: migration_20261206_205029_qlo_challenges.down,
    name: '20261206_205029_qlo_challenges',
  },
  {
    up: migration_20261206_205732_feltspace_editorial.up,
    down: migration_20261206_205732_feltspace_editorial.down,
    name: '20261206_205732_feltspace_editorial',
  },
  {
    up: migration_20261207_014917_remaining_case_studies.up,
    down: migration_20261207_014917_remaining_case_studies.down,
    name: '20261207_014917_remaining_case_studies'
  },
];
