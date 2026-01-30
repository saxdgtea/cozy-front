import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardBody, CardHeader, CardTitle } from '@/components/ui/card';

export default function AboutPage() {
  const values = [
    {
      title: 'Quality',
      description: 'We curate only the best products from trusted suppliers worldwide.',
      icon: '🌟',
    },
    {
      title: 'Affordability',
      description: 'Competitive pricing without compromising on quality.',
      icon: '💰',
    },
    {
      title: 'Convenience',
      description: 'Shop from anywhere with fast delivery across Kenya.',
      icon: '🚚',
    },
    {
      title: 'Customer First',
      description: 'Your satisfaction is our priority. We\'re here to help.',
      icon: '❤️',
    },
  ];

  const stats = [
    { value: '10K+', label: 'Happy Customers' },
    { value: '5K+', label: 'Products' },
    { value: '50+', label: 'Categories' },
    { value: '24/7', label: 'Support' },
  ];

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-r from-primary to-blue-700 py-20 text-white">
        <div className="container mx-auto px-4 text-center">
          <h1 className="mb-6 text-4xl font-bold md:text-5xl">About CozyCommerce</h1>
          <p className="mx-auto max-w-2xl text-lg text-blue-100">
            Your trusted online shopping destination in Kenya. We bring quality products at affordable prices right to your doorstep.
          </p>
        </div>
      </section>

      {/* Our Story */}
      <section className="container mx-auto px-4 py-16">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="mb-6 text-3xl font-bold text-gray-900 dark:text-white">Our Story</h2>
          <p className="mb-4 text-lg text-gray-600 dark:text-gray-400">
            CozyCommerce was founded with a simple mission: to make online shopping in Kenya easy, affordable, and enjoyable.
          </p>
          <p className="text-lg text-gray-600 dark:text-gray-400">
            We believe everyone deserves access to quality products without breaking the bank. From electronics to fashion, home goods to beauty products, we carefully curate our selection to ensure you find exactly what you need.
          </p>
        </div>
      </section>

      {/* Values */}
      <section className="bg-gray-50 py-16 dark:bg-gray-800">
        <div className="container mx-auto px-4">
          <h2 className="mb-12 text-center text-3xl font-bold text-gray-900 dark:text-white">Our Values</h2>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((value) => (
              <Card key={value.title} className="text-center">
                <CardBody>
                  <div className="mb-4 text-5xl">{value.icon}</div>
                  <h3 className="mb-2 text-xl font-semibold text-gray-900 dark:text-white">{value.title}</h3>
                  <p className="text-gray-600 dark:text-gray-400">{value.description}</p>
                </CardBody>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="container mx-auto px-4 py-16">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="text-center">
              <p className="text-4xl font-bold text-primary">{stat.value}</p>
              <p className="text-gray-600 dark:text-gray-400">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="bg-gray-50 py-16 dark:bg-gray-800">
        <div className="container mx-auto px-4">
          <h2 className="mb-12 text-center text-3xl font-bold text-gray-900 dark:text-white">Why Choose Us?</h2>
          <div className="mx-auto max-w-3xl">
            <Card>
              <CardBody>
                <ul className="space-y-4">
                  <li className="flex items-start gap-3">
                    <span className="text-green-500">✓</span>
                    <span className="text-gray-700 dark:text-gray-300"><strong>Fast Delivery:</strong> Get your orders delivered within 3-5 business days</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-green-500">✓</span>
                    <span className="text-gray-700 dark:text-gray-300"><strong>Secure Payments:</strong> Pay safely with M-Pesa, Visa, or Mastercard</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-green-500">✓</span>
                    <span className="text-gray-700 dark:text-gray-300"><strong>Easy Returns:</strong> 30-day return policy for your peace of mind</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-green-500">✓</span>
                    <span className="text-gray-700 dark:text-gray-300"><strong>24/7 Support:</strong> Our team is always here to help</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-green-500">✓</span>
                    <span className="text-gray-700 dark:text-gray-300"><strong>Quality Guaranteed:</strong> Every product is verified for quality</span>
                  </li>
                </ul>
              </CardBody>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-primary py-16 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="mb-4 text-3xl font-bold">Ready to Start Shopping?</h2>
          <p className="mb-8 text-lg text-blue-100">
            Discover thousands of products at great prices
          </p>
          <Link href="/shop">
            <Button size="lg" className="bg-white text-primary hover:bg-gray-100">
              Shop Now
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
