"use client";

import { useState, useRef } from "react";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ShineBorder } from "@/components/magicui/shine-border";
import { RainbowButton } from "@/components/magicui/rainbow-button";
import { Confetti, type ConfettiRef } from "@/components/magicui/confetti";
import confetti from "canvas-confetti";
import { ClickLogger } from "@/lib/amplitude";

export interface AdoptionData {
  badge: string;
  title: string;
  description: string;
  inputPlaceholder: string;
  buttonText: string;
  successMessage: string;
  securityFeatures: string[];
  webhookUrl?: string;
}

interface AdoptionSectionProps {
  adoptionData: AdoptionData;
}

export default function AdoptionSection({
  adoptionData,
}: AdoptionSectionProps) {
  const [email, setEmail] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const confettiRef = useRef<ConfettiRef>(null);

  const handleParticle = () => {
    const duration = 5 * 1000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

    const randomInRange = (min: number, max: number) =>
      Math.random() * (max - min) + min;

    const interval = window.setInterval(() => {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      const particleCount = 50 * (timeLeft / duration);
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 },
      });
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 },
      });
    }, 250);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setIsLoading(true);

    // 외부에서 주입받은 데이터의 웹훅 주소로 요청
    const webhookUrl = adoptionData.webhookUrl;
    if (webhookUrl) {
      await fetch(webhookUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });
    }

    setIsSubmitted(true);
    setIsLoading(false);

    // Confetti 효과 실행
    handleParticle();

    // 3초 후 상태 리셋
    setTimeout(() => {
      setIsSubmitted(false);
      setEmail("");
    }, 3000);
  };

  return (
    <>
      <section
        id="preorder"
        className="w-full py-20 md:py-10 bg-gradient-to-br from-primary/5 to-secondary/5 relative overflow-hidden"
      >
        <div className="absolute inset-0 -z-10 h-full w-full bg-white dark:bg-black bg-[linear-gradient(to_right,#f0f0f0_1px,transparent_1px),linear-gradient(to_bottom,#f0f0f0_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,#1f1f1f_1px,transparent_1px),linear-gradient(to_bottom,#1f1f1f_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_50%,#000_40%,transparent_100%)]" />
        <Confetti
          ref={confettiRef}
          className="pointer-events-none fixed inset-0 z-50"
          manualstart
        />
        <div className="container px-4 md:px-6 relative">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="flex flex-col items-center justify-center space-y-4 text-center mb-12"
          >
            <Badge
              className="rounded-full px-4 py-1.5 text-sm font-medium"
              variant="secondary"
            >
              {adoptionData.badge}
            </Badge>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight max-w-3xl">
              {adoptionData.title}
            </h2>
            <p className="max-w-[600px] text-muted-foreground md:text-lg">
              {adoptionData.description}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mx-auto max-w-md"
          >
            {isSubmitted ? (
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="text-center py-8 relative"
              >
                <div className="relative z-10">
                  <div className="text-6xl mb-4">🎉</div>
                  <h3 className="text-xl font-semibold mb-2">감사합니다!</h3>
                  <p className="text-muted-foreground">
                    {adoptionData.successMessage}
                  </p>
                </div>
              </motion.div>
            ) : (
              <div className="relative w-full rounded-lg bg-white dark:bg-gray-900 border">
                <ShineBorder
                  className="rounded-lg"
                  shineColor={["#A07CFE", "#FE8FB5", "#FFBE7B"]}
                  duration={8}
                />
                <form
                  onSubmit={handleSubmit}
                  className="flex flex-col sm:flex-row gap-3 p-4 w-full relative z-10"
                >
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={adoptionData.inputPlaceholder}
                    required
                    className="flex-1 border-none bg-transparent focus:ring-0 focus:outline-none text-foreground"
                    disabled={isLoading}
                  />
                  <div className="relative">
                    <ClickLogger eventName="landing_adoption_submit">
                      <RainbowButton
                        type="submit"
                        size="default"
                        className="whitespace-nowrap"
                        onClick={() => {
                          handleParticle();
                        }}
                      >
                        {adoptionData.buttonText}
                      </RainbowButton>
                    </ClickLogger>
                  </div>
                </form>
              </div>
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="flex items-center justify-center gap-4 mt-8 text-sm text-muted-foreground"
          >
            {adoptionData.securityFeatures.map((feature) => (
              <span key={feature}>✓ {feature}</span>
            ))}
          </motion.div>
        </div>
      </section>
    </>
  );
}
