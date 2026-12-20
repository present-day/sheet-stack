import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

import { Inbox, type MESSAGES, Phone, Sheet } from './demo'

const meta = {
  title: 'Sheet stack',
} satisfies Meta

export default meta
type Story = StoryObj

type Message = (typeof MESSAGES)[number]

/**
 * Open a message, then its photos, then press Back: each Back closes the top
 * sheet only, and the inbox never leaves the screen.
 */
export const BackClosesTheTopSheet: Story = {
  name: 'Back closes the top sheet',
  render: function Render() {
    const [message, setMessage] = useState<Message | null>(null)
    const [photosOpen, setPhotosOpen] = useState(false)

    return (
      <Phone history={['Inbox', 'Message', 'Photos']}>
        <Inbox onOpen={setMessage} />
        <Sheet
          open={message !== null}
          onClose={() => setMessage(null)}
          title={message?.subject ?? ''}
        >
          <p>
            {message?.from}: here are the shots from the tournament. The light
            over table 4 came out best.
          </p>
          {message?.photos ? (
            <button
              type="button"
              className="demo-action"
              data-open="photos"
              onClick={() => setPhotosOpen(true)}
            >
              View {message.photos} photos
            </button>
          ) : null}
        </Sheet>
        <Sheet
          open={photosOpen}
          onClose={() => setPhotosOpen(false)}
          title="Photos"
          level={2}
        >
          <div className="demo-photos">
            {['#e76f51', '#2a9d8f', '#e9c46a', '#457b9d'].map((color) => (
              <span key={color} style={{ background: color }} />
            ))}
          </div>
        </Sheet>
      </Phone>
    )
  },
}

/**
 * Type a reply, then press Back: the sheet stays open and asks first.
 * `isDirty` and `onDirtyBack` put the entry back and hand you the prompt.
 */
export const UnsavedChanges: Story = {
  name: 'Back asks before discarding',
  render: function Render() {
    const [open, setOpen] = useState(false)
    const [reply, setReply] = useState('')
    const [asking, setAsking] = useState(false)

    const close = () => {
      setOpen(false)
      setReply('')
      setAsking(false)
    }

    return (
      <Phone history={['Inbox', 'Reply']}>
        <Inbox onOpen={() => setOpen(true)} />
        <Sheet
          open={open}
          onClose={close}
          title="Reply"
          isDirty={() => reply.trim() !== ''}
          onDirtyBack={() => setAsking(true)}
        >
          <label className="demo-field">
            <span>Message</span>
            <textarea
              value={reply}
              onChange={(event) => setReply(event.target.value)}
              rows={4}
            />
          </label>
          {asking ? (
            <div
              className="demo-confirm"
              role="alertdialog"
              aria-label="Discard reply?"
            >
              <p>Discard reply?</p>
              <button type="button" onClick={() => setAsking(false)}>
                Keep editing
              </button>
              <button type="button" data-discard onClick={close}>
                Discard
              </button>
            </div>
          ) : null}
        </Sheet>
      </Phone>
    )
  },
}
