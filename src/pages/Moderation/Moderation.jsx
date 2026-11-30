import { useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useStore } from '../../context/StoreContext.jsx'
import ModerationQueue from './ModerationQueue.jsx'
import AccessDenied from './AccessDenied.jsx'

// Route /moderation. Moderators get the review queue; everyone else gets the
// access-denied screen. `?as=moderator` switches the mock user into moderator
// mode on arrival (demo entry point).
export default function Moderation() {
  const { user, grantModerator } = useStore()
  const [params] = useSearchParams()
  const asModerator = params.get('as') === 'moderator'

  useEffect(() => {
    if (asModerator && !user.isModerator) grantModerator(true)
  }, [asModerator, user.isModerator, grantModerator])

  useEffect(() => {
    const prev = document.title
    document.title = 'Moderation · Izhevsk Place'
    return () => { document.title = prev }
  }, [])

  // Render the queue straight away for ?as=moderator to avoid a flash of the
  // access-denied screen before the effect above runs.
  return user.isModerator || asModerator ? <ModerationQueue /> : <AccessDenied />
}
