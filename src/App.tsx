import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { DialogueBubble } from './components/Dialogue/DialogueBubble';
import { RotateScreen } from './components/Orientation/RotateScreen';
import { BathScene } from './components/Scenes/BathScene';
import { BedroomScene } from './components/Scenes/BedroomScene';
import { HomeGardenScene } from './components/Scenes/HomeGardenScene';
import { VetClinicScene } from './components/Scenes/VetClinicScene';
import { ActionDock } from './components/UI/ActionDock';
import { CareNotebookModal } from './components/UI/CareNotebookModal';
import { TopStatusBar } from './components/UI/TopStatusBar';
import { useOrientation } from './hooks/useOrientation';
import { useTimeOfDay } from './hooks/useTimeOfDay';
import { useTuayfuLife } from './hooks/useTuayfuLife';

export function App() {
  const orientation = useOrientation();
  const timeOfDay = useTimeOfDay();
  const life = useTuayfuLife();
  const [notebookOpen, setNotebookOpen] = useState(false);

  const worldRevealed = !orientation.shouldShowRotatePrompt;

  return (
    <div
      className="fixed inset-x-0 top-0 h-[100dvh] w-full overflow-hidden bg-[#FFFDF7]"
      style={{ height: 'var(--app-height, 100dvh)' }}
    >
      {/* Mobile Portrait Orientation Gate (exact same UX as Pipi & Bam world) */}
      <RotateScreen visible={orientation.shouldShowRotatePrompt} />

      {worldRevealed && (
        <div className="relative h-full w-full overflow-hidden">
          {/* Top Status & Caretaker Bar */}
          <TopStatusBar
            state={life.state}
            growth={life.growth}
            timeOfDay={timeOfDay}
            syncStatus={life.syncStatus}
            isPreviewingAge={life.previewAgeDays !== null}
            onExitAgePreview={() => life.setPreviewAgeDays(null)}
            onChangeCaretaker={life.setCaretaker}
            onOpenNotebook={() => setNotebookOpen(true)}
            onOpenVet={() => life.setScene('vet')}
          />

          {/* Active Living Home Scene */}
          <AnimatePresence mode="wait">
            {life.scene === 'garden' && (
              <motion.div
                key="garden"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="h-full w-full"
              >
                <HomeGardenScene
                  timeOfDay={timeOfDay}
                  growth={life.growth}
                  activity={life.activity}
                  caretaker={life.state.caretaker}
                  activeSpeaker={life.activeDialogue?.speaker}
                  hydration={life.state.hydration}
                  fullness={life.state.fullness}
                  cleanliness={life.state.cleanliness}
                  isSick={Boolean(life.state.activeIllness)}
                  bowlFilled={life.bowlFilled}
                  onClickPipi={life.talkToPipi}
                  onClickBam={life.talkToBam}
                  onClickTuayfu={life.petTuayfu}
                  onClickWaterBowl={life.giveWater}
                  onClickFoodBowl={() =>
                    life.feedTuayfu(
                      life.state.activeIllness
                        ? 'gentle-recovery'
                        : life.growth.stage === 'baby-puppy' ||
                            life.growth.stage === 'growing-puppy'
                          ? 'puppy-kibble'
                          : 'adult-kibble'
                    )
                  }
                />
              </motion.div>
            )}

            {life.scene === 'bath' && (
              <motion.div
                key="bath"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="h-full w-full"
              >
                <BathScene
                  growth={life.growth}
                  cleanliness={life.state.cleanliness}
                  daysSinceBath={life.daysSinceBath}
                  isSick={Boolean(life.state.activeIllness)}
                  onCompleteBath={life.completeBath}
                  onBrushCoat={life.brushCoat}
                  onBackHome={() => life.setScene('garden')}
                />
              </motion.div>
            )}

            {life.scene === 'bedroom' && (
              <motion.div
                key="bedroom"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="h-full w-full"
              >
                <BedroomScene
                  timeOfDay={timeOfDay}
                  growth={life.growth}
                  isSleeping={life.state.isSleeping}
                  energy={life.state.energy}
                  isSick={Boolean(life.state.activeIllness)}
                  cleanliness={life.state.cleanliness}
                  activeSpeaker={life.activeDialogue?.speaker}
                  onTuckIntoBed={life.tuckIntoBed}
                  onWakeTuayfu={life.wakeTuayfu}
                  onClickPipi={life.talkToPipi}
                  onClickBam={life.talkToBam}
                  onClickTuayfu={life.petTuayfu}
                  onBackHome={() => life.setScene('garden')}
                />
              </motion.div>
            )}

            {life.scene === 'vet' && (
              <motion.div
                key="vet"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="h-full w-full"
              >
                <VetClinicScene
                  growth={life.growth}
                  realAgeDays={life.realGrowth.ageDays}
                  activeIllness={life.state.activeIllness}
                  completedVaccines={life.state.completedVaccines}
                  cleanliness={life.state.cleanliness}
                  onTreatIllness={life.treatIllnessAtVet}
                  onWellnessCheckup={life.performWellnessCheckup}
                  onReceiveVaccine={life.receiveVaccine}
                  onGoRestInBed={() => life.tuckIntoBed()}
                  onBackHome={() => life.setScene('garden')}
                />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Hand-drawn Speech Dialogue Bubble (Pipi, Bam, Tuayfu, Vet) */}
          <DialogueBubble
            dialogue={life.activeDialogue}
            stepIndex={life.dialogueStep}
            totalSteps={life.dialogueTotal}
            onAdvance={life.advanceDialogue}
            onClose={life.closeDialogue}
          />

          {/* Bottom Care Dock */}
          <ActionDock
            scene={life.scene}
            growth={life.growth}
            isSleeping={life.state.isSleeping}
            isSick={Boolean(life.state.activeIllness)}
            fullness={life.state.fullness}
            hydration={life.state.hydration}
            cleanliness={life.state.cleanliness}
            energy={life.state.energy}
            onSelectScene={life.setScene}
            onFeed={life.feedTuayfu}
            onGiveWater={life.giveWater}
          />

          {/* Growth, Health, Diary & Sync Notebook Modal */}
          <CareNotebookModal
            open={notebookOpen}
            state={life.state}
            realGrowth={life.realGrowth}
            previewAgeDays={life.previewAgeDays}
            supabaseEnabled={life.supabaseEnabled}
            homeCode={life.homeCode}
            syncStatus={life.syncStatus}
            lastSyncedAt={life.lastSyncedAt}
            syncError={life.syncError}
            onChangeHomeCode={life.changeHomeCode}
            onManualSync={() => void life.syncFromCloud(false)}
            onChangePreviewAge={life.setPreviewAgeDays}
            onClose={() => setNotebookOpen(false)}
            onGetShareCode={life.getShareCode}
            onImportShareCode={life.importShareCode}
            onResetAdoption={life.resetAdoptionToday}
          />
        </div>
      )}

      {/* Gentle Toast Notification */}
      <AnimatePresence>
        {life.toast && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="pointer-events-none fixed bottom-16 right-4 z-[200] rounded-xl border-2 border-[#2C2623] bg-[#FFF8EC] px-3.5 py-2 text-xs font-semibold text-[#2C2623] sketch-shadow-sm"
          >
            ✨ {life.toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
