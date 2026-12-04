import {
  ArrowLeftIcon,
  LockKeyholeIcon,
  SparklesIcon,
  UserIcon,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageHeader } from '@/components/common/PageHeader'
import { PasswordSecurityPanel } from '@/components/settings/PasswordSecurityPanel'
import { PersonalizationSettingsPanel } from '@/components/settings/PersonalizationSettingsPanel'
import { ProfileSettingsPanel } from '@/components/settings/ProfileSettingsPanel'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsPanel, TabsTab } from '@/components/ui/tabs'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export function SettingsPage() {
  useDocumentTitle('Settings')

  return (
    <div className="min-h-dvh bg-background">
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-7 px-4 py-8 sm:px-6 sm:py-10">
        <div className="flex flex-col gap-4">
          <div>
            <Button
              className="-ms-2.5 rounded-xl text-muted-foreground hover:text-foreground"
              render={<Link to="/chat" />}
              size="default"
              variant="ghost"
            >
              <ArrowLeftIcon aria-hidden="true" />
              <span>Back to chat</span>
            </Button>
          </div>

          <PageHeader
            description="Personalize your AI assistant, appearance, account profile, and password security."
            title="Settings"
          />
        </div>

        <Tabs className="gap-6" defaultValue="personalization">
          <div className="overflow-x-auto pb-0.5">
            <TabsList
              aria-label="Settings sections"
              className="w-full rounded-xl p-1 sm:w-fit"
              size="lg"
            >
              <TabsTab
                className="rounded-lg px-3.5 sm:flex-none"
                value="personalization"
              >
                <SparklesIcon aria-hidden="true" />
                <span>AI & Appearance</span>
              </TabsTab>
              <TabsTab
                className="rounded-lg px-3.5 sm:flex-none"
                value="profile"
              >
                <UserIcon aria-hidden="true" />
                <span>Profile</span>
              </TabsTab>
              <TabsTab
                className="rounded-lg px-3.5 sm:flex-none"
                value="security"
              >
                <LockKeyholeIcon aria-hidden="true" />
                <span>Security</span>
              </TabsTab>
            </TabsList>
          </div>

          <TabsPanel value="personalization">
            <PersonalizationSettingsPanel />
          </TabsPanel>

          <TabsPanel value="profile">
            <ProfileSettingsPanel />
          </TabsPanel>

          <TabsPanel value="security">
            <PasswordSecurityPanel />
          </TabsPanel>
        </Tabs>
      </main>
    </div>
  )
}

export default SettingsPage
