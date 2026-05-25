import nodemailer from 'nodemailer';

const testAccount = await nodemailer.createTestAccount();

const transporter = nodemailer.createTransport({
    host: 'smtp.ethereal.email',
    port: 587,
    secure: false,
    auth: {
        user: testAccount.user,
        pass: testAccount.pass,
    },
});

export async function sendFakeMail(to, subject, text, html) {
    
    const info = await transporter.sendMail({
        from: '"TIIF Matchday" <no-reply@tiif.dk>',
        to,
        subject,
        text,
        html,
    });
    
    console.log('Message sent:' + info.messageId);
    console.log('Preview URL:' + nodemailer.getTestMessageUrl(info));

    return {
        messageId: info.messageId,
        preview: nodemailer.getTestMessageUrl(info)
    };
}