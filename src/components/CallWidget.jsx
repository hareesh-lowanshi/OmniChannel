import { useState } from "react";

import FloatingCallButton from "./FloatingCallButton";
import DialpadModal from "./DialpadModal";
import OngoingCallModal from "./OngoingCallModal";

export default function CallWidget({
  positionClass = "fixed bottom-6 right-4 z-30 xl:bottom-[44px] xl:right-[48px]",
}) {
  const [showDialpad, setShowDialpad] = useState(false);
  const [activeCallNumber, setActiveCallNumber] = useState(null);

  const handleCall = (number) => {
    // TODO(API): actual call/telephony logic goes here
    setShowDialpad(false);
    setActiveCallNumber(number);
  };

  const handleEndCall = () => {
    // TODO(API): call disconnect logic goes here
    setActiveCallNumber(null);
  };

  return (
    <>
      {!showDialpad && !activeCallNumber && (
        <FloatingCallButton
          size="lg"
          onClick={() => setShowDialpad(true)}
          positionClass={positionClass}
        />
      )}

      <DialpadModal open={showDialpad} onClose={() => setShowDialpad(false)} onCall={handleCall} />

      <OngoingCallModal
        open={!!activeCallNumber}
        number={activeCallNumber}
        onEndCall={handleEndCall}
      />
    </>
  );
}