import { Router } from 'express';
import { fieldsRouter } from './fields';
import { keysRouter } from './keys';
import { registrationRouter } from './registration';
import { usersRouter } from './users';
import { authRouter } from './auth';
import { quizzesRouter } from './quizzes';
import { statsRouter } from './stats';
import { achievementsRouter } from './achievements';
import { settingsRouter } from './settings';
import { presenceRouter } from './presence';
import { bewertungenRouter } from './bewertungen';
import { aktivitaetRouter } from './aktivitaet';
import { profilRouter } from './profil';
import { forumRouter, forumZugang } from './forum';
import { chatRouter } from './chat';
import { photosRouter } from './photos';
import { quizshowRouter } from './quizshow';
import { imageReviewsRouter } from './image-reviews';
import { tycoonRouter } from './tycoon';
import { gastRouter } from './gast';
import { meldungenRouter } from './meldungen';
import { quizAenderungenRouter } from './quiz-aenderungen';
import { appsRouter } from './apps';
import { glossarFreigabenRouter } from './glossar-freigaben';
import { nachrichtenRouter } from './nachrichten';
import { guruRouter } from './guru';
import { startseiteRouter } from './startseite';
import { duelleRouter } from './duelle';
import { kleineisenBilderRouter } from './kleineisen-bilder';
import { requireAuth, requireAdmin } from '../middleware/auth';

export const apiRouter = Router();

apiRouter.use('/fields', fieldsRouter);
apiRouter.use('/register', registrationRouter);
// Nutzerliste/Löschen nur für Admins (war bis 2026-11-10 ohne Anmeldung erreichbar)
apiRouter.use('/users', requireAuth, requireAdmin, usersRouter);
apiRouter.use('/keys', requireAuth, requireAdmin, keysRouter);
apiRouter.use('/auth', authRouter);
apiRouter.use('/quizzes', quizzesRouter);
apiRouter.use('/stats', statsRouter);
apiRouter.use('/achievements', achievementsRouter);
apiRouter.use('/settings', settingsRouter);
apiRouter.use('/image-reviews', requireAuth, requireAdmin, imageReviewsRouter);
apiRouter.use('/photos', requireAuth, requireAdmin, photosRouter);
apiRouter.use('/presence', presenceRouter);
apiRouter.use('/bewertungen', bewertungenRouter);
apiRouter.use('/aktivitaet', aktivitaetRouter);
apiRouter.use('/profil', profilRouter);
apiRouter.use('/forum', forumZugang, forumRouter); // Konto ODER Seiten-Login (2026-11-15)
apiRouter.use('/chat', requireAuth, chatRouter);
apiRouter.use('/tycoon', requireAuth, tycoonRouter);
apiRouter.use('/gast', gastRouter);
apiRouter.use('/meldungen', meldungenRouter);
apiRouter.use('/quizshow', quizshowRouter);
apiRouter.use('/apps', appsRouter);
apiRouter.use('/startseite', startseiteRouter); // eigene Ordner der Startseite (2026-11-15)
apiRouter.use('/quiz-aenderungen', quizAenderungenRouter);
apiRouter.use('/duelle', duelleRouter); // Duellmodus (2026-11-24)
apiRouter.use('/kleineisen-bilder', kleineisenBilderRouter); // Bildvorschlaege abhaken (2026-11-24)
apiRouter.use('/glossar-freigaben', glossarFreigabenRouter);
apiRouter.use('/nachrichten', requireAuth, nachrichtenRouter);
apiRouter.use('/guru', requireAuth, requireAdmin, guruRouter);
